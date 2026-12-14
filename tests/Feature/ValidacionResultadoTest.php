<?php

namespace Tests\Feature;

use App\Diagnosticos\PerfilDiagnostico;
use App\Models\Analista;
use App\Models\Area;
use App\Models\DatosGeneral;
use App\Models\Diagnostico;
use App\Models\Direccion;
use App\Models\Especie;
use App\Models\Estado;
use App\Models\FuncionZootecnica;
use App\Models\HistoriaClinica;
use App\Models\Muestra;
use App\Models\Municipio;
use App\Models\Propietario;
use App\Models\Raza;
use App\Models\Servicio;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

/**
 * QR de la hoja de resultados: folio por diagnóstico de las áreas que lo
 * llevan (PCR) y los datos públicos que consulta deploy/validar.php.
 */
class ValidacionResultadoTest extends TestCase
{
    use RefreshDatabase;

    private HistoriaClinica $historia;

    private ?User $emisor = null;

    protected function setUp(): void
    {
        parent::setUp();

        $propietario = Propietario::create(['nombre' => 'Guillermo', 'apellidos' => 'Reyes']);
        $estado = Estado::where('clave', 'JAL')->firstOrFail();
        $municipio = Municipio::firstOrCreate(['nombre' => 'Tonalá', 'estado_id' => $estado->id]);
        $direccion = Direccion::create([
            'propietario_id' => $propietario->id, 'calle' => 'Hidalgo', 'numero_exterior' => '108',
            'colonia' => 'Centro', 'municipio_id' => $municipio->id, 'estado_id' => $estado->id,
            'codigo_postal' => '45400',
        ]);
        $especie = Especie::firstOrCreate(['nombre' => 'Aves']);

        $this->historia = HistoriaClinica::create([
            'propietario_id' => $propietario->id,
            'direccion_id' => $direccion->id,
            'especie_id' => $especie->id,
            'raza_id' => Raza::firstOrCreate(['nombre' => 'Varias', 'especie_id' => $especie->id])->id,
            'funcion_zootecnica_id' => FuncionZootecnica::create(['nombre' => 'Postura'])->id,
            'fecha_recepcion' => '2026-11-02 10:00:00',
            'edad_unidad' => 'Meses',
            'edad_valor' => 8,
            'animales_explotacion' => 12000,
        ]);

        DatosGeneral::create([
            'razon_social' => 'Comité', 'nombre_laboratorio' => 'Laboratorio de Diagnóstico',
            'direccion' => 'Av. 1', 'colonia' => 'Centro', 'estado_id' => $estado->id,
            'municipio_id' => $municipio->id, 'jefe_laboratorio' => 'Dra. López',
            'numero_autorizacion' => 'SENASICA-123',
        ]);
    }

    private function analisis(
        PerfilDiagnostico $perfil,
        string $estado = Diagnostico::ESTADO_EMITIDO,
        string $descripcion = 'Diagnóstico de influenza aviar mediante RT-PCR en tiempo real',
    ): Muestra {
        $area = Area::create(['nombre' => 'Área '.$perfil->value.random_int(1, 9999), 'perfil_diagnostico' => $perfil]);
        $servicio = Servicio::create([
            'clave' => strtoupper(substr(md5(microtime()), 0, 8)), 'siglas' => 'IA',
            'descripcion' => $descripcion,
            'activo' => true, 'area_id' => $area->id,
        ]);
        $muestra = $this->historia->muestras()->create(['servicio_id' => $servicio->id, 'cantidad' => 5]);
        $diagnostico = Diagnostico::create([
            'muestra_id' => $muestra->id,
            'estado' => $estado,
            'emitido_por' => ($this->emisor ??= User::factory()->create(['name' => 'Dra. Ramírez']))->id,
            'fecha_realizacion' => '2026-11-03',
            'fecha_emision' => '2026-11-05 09:00:00',
        ]);
        $diagnostico->muestras()->create(['cantidad' => 5, 'identificacion' => 'HISOPO', 'resultado' => 'negativo']);

        return $muestra;
    }

    private function imprimir(Muestra $muestra): TestResponse
    {
        return $this->actingAs(User::factory()->create(['es_admin' => true]))
            ->get(route('historias-clinicas.vista-previa-resultado', [$this->historia, $muestra]));
    }

    public function test_solo_el_pcr_de_influenza_aviar_lleva_folio_en_la_hoja(): void
    {
        $pcr = $this->analisis(PerfilDiagnostico::Pcr);
        $otroPcr = $this->analisis(PerfilDiagnostico::Pcr, descripcion: 'INFLUENZA PORCINA PCR');
        $hi = $this->analisis(PerfilDiagnostico::Virologia, descripcion: 'H5N2 INFLUENZA AVIAR/HI ACUERDO DOF 21/06/2011');

        $analista = User::factory()->create(['name' => 'Dr. Mendoza']);
        $pcr->servicio->area->update(['analista_responsable_id' => $analista->id]);

        $this->imprimir($pcr)->assertInertia(fn ($page) => $page
            ->where('muestra.url_validacion', fn ($url) => str_starts_with($url, config('services.validacion.url').'?folio='))
            ->where('muestra.es_influenza_aviar_pcr', true)
            ->where('muestra.servicio.area.analista_responsable.name', 'Dr. Mendoza'));

        foreach ([$otroPcr, $hi] as $otro) {
            $this->imprimir($otro)->assertInertia(fn ($page) => $page
                ->where('muestra.url_validacion', null)
                ->where('muestra.es_influenza_aviar_pcr', false));
        }

        $this->assertNull($otroPcr->diagnostico->fresh()->folio_validacion);

        $folio = $pcr->diagnostico->fresh()->folio_validacion;
        $this->assertMatchesRegularExpression('/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/', $folio);

        // Reimprimir no cambia el folio: el QR ya impreso sigue sirviendo.
        $this->imprimir($pcr);
        $this->assertSame($folio, $pcr->diagnostico->fresh()->folio_validacion);
    }

    public function test_firma_el_responsable_del_area_o_quien_emitio_con_su_titulo(): void
    {
        $muestra = $this->analisis(PerfilDiagnostico::Serologia, descripcion: 'BRUCELLA');
        $firma = fn (string $nombre) => $this->imprimir($muestra)
            ->assertInertia(fn ($page) => $page->where('firmaAnalista', $nombre));

        // Sin responsable en el área firma quien emitió; el título es opcional.
        $firma('Dra. Ramírez');
        $this->emisor->update(['name' => 'Ana Ramírez', 'titulo' => 'MVZ']);
        $firma('MVZ Ana Ramírez');

        $analista = User::factory()->create(['name' => 'Dr. Mendoza']);
        $muestra->servicio->area->update(['analista_responsable_id' => $analista->id]);
        $firma('Dr. Mendoza');

        // El analista asignado al análisis en servicios va antes que el área.
        $asignado = Analista::create(['nombre' => 'MVZ Laura Gil', 'area_id' => $muestra->servicio->area_id]);
        $muestra->servicio->update(['analista_id' => $asignado->id]);
        $firma('MVZ Laura Gil');
    }

    public function test_sin_emisor_registrado_firma_quien_capturo_el_diagnostico(): void
    {
        $muestra = $this->analisis(PerfilDiagnostico::Serologia, descripcion: 'BRUCELLA');
        $capturo = User::factory()->create(['name' => 'Luis Soto', 'titulo' => 'QFB']);
        $muestra->diagnostico->update(['created_by' => $capturo->id]);

        // Con emisor registrado, quien capturó no firma.
        $this->imprimir($muestra)->assertInertia(fn ($page) => $page->where('firmaAnalista', 'Dra. Ramírez'));

        $muestra->diagnostico->update(['emitido_por' => null]);
        $this->imprimir($muestra)->assertInertia(fn ($page) => $page->where('firmaAnalista', 'QFB Luis Soto'));
    }

    public function test_el_pcr_de_influenza_aviar_firma_como_cualquier_analisis(): void
    {
        $muestra = $this->analisis(PerfilDiagnostico::Pcr);
        $analista = User::factory()->create(['name' => 'Dr. Mendoza']);
        $muestra->servicio->area->update(['analista_responsable_id' => $analista->id]);

        $this->imprimir($muestra)->assertInertia(fn ($page) => $page->where('firmaAnalista', 'Dr. Mendoza'));
    }

    public function test_el_folio_muestra_los_datos_del_resultado(): void
    {
        Carbon::setTestNow('2026-11-20 12:00:00');
        $muestra = $this->analisis(PerfilDiagnostico::Pcr);
        $folio = $muestra->diagnostico->asegurarFolioValidacion();

        $this->getJson(route('validacion.show', strtolower($folio)))
            ->assertOk()
            ->assertExactJson([
                'valido' => true,
                'vigente' => true,
                'numero_caso' => $this->historia->numero_caso,
                'fecha_recepcion' => '02/11/2026',
                'fecha_inicio' => '03/11/2026',
                'fecha_conclusion' => '05/11/2026',
                'cliente' => 'Guillermo Reyes',
                'resultado' => 'Negativo',
                'laboratorio' => 'Laboratorio de Diagnóstico',
                'autorizacion' => 'SENASICA-123',
                'animales_explotacion' => 12000,
                'domicilio_cliente' => 'Hidalgo 108, Centro, Tonalá, Jalisco, C.P. 45400',
                'numero_muestras' => 5,
                'edad' => '8 Meses',
                'funcion' => 'Postura',
                'prueba' => 'Diagnóstico de influenza aviar mediante RT-PCR en tiempo real',
                'responsable_laboratorio' => 'Dra. López',
                'vigencia' => '05/12/2026',
            ]);
    }

    public function test_pasados_30_dias_el_resultado_ya_no_esta_vigente(): void
    {
        $folio = $this->analisis(PerfilDiagnostico::Pcr)->diagnostico->asegurarFolioValidacion();

        Carbon::setTestNow('2026-12-05 23:00:00');
        $this->getJson(route('validacion.show', $folio))->assertJson(['vigente' => true]);

        Carbon::setTestNow('2026-12-06 08:00:00');
        $this->getJson(route('validacion.show', $folio))->assertJson(['valido' => true, 'vigente' => false]);
    }

    public function test_con_varios_resultados_se_dan_las_cantidades(): void
    {
        $muestra = $this->analisis(PerfilDiagnostico::Pcr);
        $muestra->diagnostico->muestras()->delete();
        $muestra->diagnostico->muestras()->createMany([
            ['cantidad' => 3, 'identificacion' => 'HISOPO', 'resultado' => 'negativo'],
            ['cantidad' => 2, 'identificacion' => 'HISOPO', 'resultado' => 'positivo'],
        ]);

        $this->getJson(route('validacion.show', $muestra->diagnostico->asegurarFolioValidacion()))
            ->assertJson(['resultado' => 'Negativo (3), Positivo (2)']);
    }

    public function test_un_folio_inexistente_o_de_un_diagnostico_no_emitido_no_es_valido(): void
    {
        $this->getJson(route('validacion.show', 'AAAA-BBBB-CCCC'))
            ->assertNotFound()
            ->assertExactJson(['valido' => false]);

        // Se emitió e imprimió, y luego se reabrió.
        $muestra = $this->analisis(PerfilDiagnostico::Pcr);
        $folio = $muestra->diagnostico->asegurarFolioValidacion();
        $muestra->diagnostico->update(['estado' => Diagnostico::ESTADO_EN_PROCESO]);

        $this->getJson(route('validacion.show', $folio))
            ->assertNotFound()
            ->assertExactJson(['valido' => false]);
    }

    public function test_la_validacion_no_requiere_sesion(): void
    {
        $folio = $this->analisis(PerfilDiagnostico::Pcr)->diagnostico->asegurarFolioValidacion();

        $this->assertGuest();
        $this->getJson(route('validacion.show', $folio))->assertOk();
    }

    public function test_el_numero_de_autorizacion_se_guarda_en_datos_generales(): void
    {
        $datos = DatosGeneral::first();

        $this->actingAs(User::factory()->create(['es_admin' => true]))
            ->put(route('datos-generales.update'), [
                ...$datos->only(['razon_social', 'nombre_laboratorio', 'direccion', 'colonia', 'estado_id', 'municipio_id', 'jefe_laboratorio']),
                'numero_autorizacion' => 'AUT-2026-77',
            ])
            ->assertSessionHasNoErrors();

        $this->assertSame('AUT-2026-77', $datos->fresh()->numero_autorizacion);
    }
}
