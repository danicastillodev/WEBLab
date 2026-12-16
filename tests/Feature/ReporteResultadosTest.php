<?php

namespace Tests\Feature;

use App\Http\Controllers\ReporteResultadosController;
use App\Models\Diagnostico;
use App\Models\Direccion;
use App\Models\Especie;
use App\Models\Estado;
use App\Models\HistoriaClinica;
use App\Models\Muestra;
use App\Models\Municipio;
use App\Models\Norma;
use App\Models\Propietario;
use App\Models\Raza;
use App\Models\Servicio;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Hoja de resultados (F070): una pantalla con los análisis de la historia y
 * una hoja por cada análisis emitido, que se imprime por separado.
 */
class ReporteResultadosTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private HistoriaClinica $historia;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create(['es_admin' => true]);

        $propietario = Propietario::create(['nombre' => 'Guillermo', 'apellidos' => 'Reyes']);
        $estado = Estado::where('clave', 'JAL')->firstOrFail();
        $municipio = Municipio::firstOrCreate(['nombre' => 'Tonalá', 'estado_id' => $estado->id]);
        $direccion = Direccion::create([
            'propietario_id' => $propietario->id, 'calle' => 'Hidalgo', 'numero_exterior' => '108',
            'municipio_id' => $municipio->id, 'estado_id' => $estado->id,
        ]);
        $especie = Especie::firstOrCreate(['nombre' => 'Caprino']);

        $this->historia = HistoriaClinica::create([
            'propietario_id' => $propietario->id,
            'direccion_id' => $direccion->id,
            'especie_id' => $especie->id,
            'raza_id' => Raza::firstOrCreate(['nombre' => 'Varias', 'especie_id' => $especie->id])->id,
            'fecha_recepcion' => '2026-08-27 10:00:00',
            'edad_unidad' => 'NR',
        ]);
    }

    private function analisis(string $clave, ?string $estado = null): Muestra
    {
        $servicio = Servicio::create(['clave' => $clave, 'siglas' => $clave, 'descripcion' => "Análisis {$clave}", 'activo' => true]);
        $muestra = $this->historia->muestras()->create(['servicio_id' => $servicio->id, 'cantidad' => 3]);

        if ($estado) {
            Diagnostico::create([
                'muestra_id' => $muestra->id,
                'estado' => $estado,
                'fecha_realizacion' => '2026-08-28',
                'fecha_emision' => $estado === Diagnostico::ESTADO_EMITIDO ? '2026-08-28 11:50:00' : null,
                'resultado' => '<p>3 sueros negativos</p>',
            ]);
        }

        return $muestra;
    }

    private function vistaPrevia(Muestra $muestra)
    {
        return $this->actingAs($this->admin)
            ->get(route('historias-clinicas.vista-previa-resultado', [$this->historia, $muestra]));
    }

    private function imprimir(Muestra $muestra)
    {
        return $this->actingAs($this->admin)
            ->postJson(route('historias-clinicas.imprimir-resultado', [$this->historia, $muestra]));
    }

    public function test_lista_todos_los_analisis_con_su_estado_y_numero_de_impresion(): void
    {
        $emitido = $this->analisis('BRT', Diagnostico::ESTADO_EMITIDO);
        $emitido->diagnostico->forceFill(['impresiones' => 2])->save();
        $this->analisis('COPRO', Diagnostico::ESTADO_EN_PROCESO);
        $this->analisis('HEM');
        $this->analisis('PCR', Diagnostico::ESTADO_CANCELADO);

        $this->actingAs($this->admin)
            ->get(route('historias-clinicas.resultados', $this->historia))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('HistoriasClinicas/ResultadosAnalisis')
                ->where('historia.numero_caso', $this->historia->numero_caso)
                ->has('analisis', 4)
                ->where('analisis.0.clave', 'BRT')
                ->where('analisis.0.estado', Diagnostico::ESTADO_EMITIDO)
                ->where('analisis.0.impresiones', 2)
                ->where('analisis.1.estado', Diagnostico::ESTADO_EN_PROCESO)
                ->where('analisis.1.impresiones', 0)
                ->where('analisis.2.estado', Diagnostico::ESTADO_PENDIENTE)
                ->where('analisis.3.estado', Diagnostico::ESTADO_CANCELADO));

        // Ver la lista no cuenta como impresión.
        $this->assertSame(2, $emitido->diagnostico->fresh()->impresiones);
    }

    public function test_un_analisis_sin_resultado_emitido_no_tiene_hoja(): void
    {
        foreach ([$this->analisis('BRT', Diagnostico::ESTADO_EN_PROCESO), $this->analisis('HEM')] as $muestra) {
            $this->vistaPrevia($muestra)->assertNotFound();
            $this->imprimir($muestra)->assertNotFound();
        }
    }

    public function test_un_analisis_de_otra_historia_no_tiene_hoja_en_esta(): void
    {
        $ajeno = HistoriaClinica::create($this->historia->only([
            'propietario_id', 'direccion_id', 'especie_id', 'raza_id', 'fecha_recepcion', 'edad_unidad',
        ]));
        $servicio = Servicio::create(['clave' => 'OTRO', 'descripcion' => 'Otro', 'activo' => true]);
        $muestra = $ajeno->muestras()->create(['servicio_id' => $servicio->id, 'cantidad' => 1]);
        Diagnostico::create(['muestra_id' => $muestra->id, 'estado' => Diagnostico::ESTADO_EMITIDO, 'fecha_realizacion' => '2026-08-28']);

        $this->vistaPrevia($muestra)->assertNotFound();
        $this->imprimir($muestra)->assertNotFound();
        $this->assertSame(0, $muestra->diagnostico->fresh()->impresiones);
    }

    public function test_la_vista_previa_muestra_la_hoja_sin_contar_impresion(): void
    {
        $this->analisis('BRT', Diagnostico::ESTADO_EMITIDO);
        $copro = $this->analisis('COPRO', Diagnostico::ESTADO_EMITIDO);
        $this->analisis('HEM', Diagnostico::ESTADO_EN_PROCESO);

        $this->vistaPrevia($copro)
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('HistoriasClinicas/Resultados')
                ->where('muestra.id', $copro->id)
                ->where('muestra.servicio.siglas', 'COPRO')
                ->where('muestra.diagnostico.impresiones', 0)
                ->where('numero', 2)
                ->where('total', 3)
                ->where('historia.numero_caso', $this->historia->numero_caso));
        $this->vistaPrevia($copro);

        $this->assertSame(0, $copro->diagnostico->fresh()->impresiones);
        $this->assertSame(HistoriaClinica::IMPRESO_NO, $this->historia->fresh()->impreso);
    }

    public function test_imprimir_suma_una_impresion_solo_al_analisis_impreso(): void
    {
        $brt = $this->analisis('BRT', Diagnostico::ESTADO_EMITIDO);
        $copro = $this->analisis('COPRO', Diagnostico::ESTADO_EMITIDO);

        $this->imprimir($copro)->assertOk()->assertJsonPath('impresiones', 1);
        $this->imprimir($copro)->assertOk()->assertJsonPath('impresiones', 2);

        $this->assertSame(2, $copro->diagnostico->fresh()->impresiones);
        $this->assertSame(0, $brt->diagnostico->fresh()->impresiones);
        // Quedan análisis sin imprimir: la historia está impresa en parte.
        $this->assertSame(HistoriaClinica::IMPRESO_PARCIAL, $this->historia->fresh()->impreso);
    }

    public function test_la_historia_queda_impresa_cuando_cada_analisis_se_imprimio(): void
    {
        $brt = $this->analisis('BRT', Diagnostico::ESTADO_EMITIDO);
        $copro = $this->analisis('COPRO', Diagnostico::ESTADO_EMITIDO);
        // Un análisis cancelado no se espera para dar la historia por impresa.
        $this->analisis('PCR', Diagnostico::ESTADO_CANCELADO);

        $this->imprimir($brt);
        $this->assertSame(HistoriaClinica::IMPRESO_PARCIAL, $this->historia->fresh()->impreso);

        $this->imprimir($copro);
        $this->assertSame(HistoriaClinica::IMPRESO_SI, $this->historia->fresh()->impreso);
    }

    public function test_la_hoja_trae_las_normas_en_su_orden_de_impresion(): void
    {
        $emitido = $this->analisis('PCR', Diagnostico::ESTADO_EMITIDO);
        [$a, $b] = [Norma::create(['nombre' => 'A']), Norma::create(['nombre' => 'B'])];
        $emitido->servicio->normas()->attach([$a->id => ['orden' => 2], $b->id => ['orden' => 1]]);

        $this->vistaPrevia($emitido)
            ->assertInertia(fn ($page) => $page
                ->where('muestra.servicio.normas.0.nombre', 'B')
                ->where('muestra.servicio.normas.1.nombre', 'A'));
    }

    public function test_requiere_permiso_para_ver_historias(): void
    {
        $emitido = $this->analisis('BRT', Diagnostico::ESTADO_EMITIDO);
        $sinPermiso = User::factory()->create(['es_admin' => false]);

        $this->actingAs($sinPermiso)
            ->get(route('historias-clinicas.resultados', $this->historia))
            ->assertForbidden();
        $this->actingAs($sinPermiso)
            ->get(route('historias-clinicas.vista-previa-resultado', [$this->historia, $emitido]))
            ->assertForbidden();
        $this->actingAs($sinPermiso)
            ->postJson(route('historias-clinicas.imprimir-resultado', [$this->historia, $emitido]))
            ->assertForbidden();
        $this->assertSame(0, $emitido->diagnostico->fresh()->impresiones);
    }

    /** Usuario que ve historias clínicas, con o sin el permiso de imprimir. */
    private function usuarioDeHistorias(bool $puedeImprimir, bool $puedeReimprimir = false): User
    {
        $user = User::factory()->create(['es_admin' => false]);
        $user->permissions()->create(['modulo' => 'historias-clinicas', 'ver' => true]);
        if ($puedeImprimir) {
            $user->permisosGranulares()->create(['clave' => ReporteResultadosController::PERMISO_IMPRIMIR]);
        }
        if ($puedeReimprimir) {
            $user->permisosGranulares()->create(['clave' => ReporteResultadosController::PERMISO_REIMPRIMIR]);
        }

        return $user;
    }

    public function test_sin_permiso_de_imprimir_solo_llega_a_la_vista_previa(): void
    {
        $emitido = $this->analisis('BRT', Diagnostico::ESTADO_EMITIDO);
        $usuario = $this->usuarioDeHistorias(puedeImprimir: false);

        $this->actingAs($usuario)
            ->get(route('historias-clinicas.vista-previa-resultado', [$this->historia, $emitido]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('puedeImprimir', false));

        $this->actingAs($usuario)
            ->postJson(route('historias-clinicas.imprimir-resultado', [$this->historia, $emitido]))
            ->assertForbidden();

        $this->assertSame(0, $emitido->diagnostico->fresh()->impresiones);
        $this->assertSame(HistoriaClinica::IMPRESO_NO, $this->historia->fresh()->impreso);
    }

    public function test_con_permiso_de_imprimir_se_imprime(): void
    {
        $emitido = $this->analisis('BRT', Diagnostico::ESTADO_EMITIDO);
        $usuario = $this->usuarioDeHistorias(puedeImprimir: true);

        $this->actingAs($usuario)
            ->get(route('historias-clinicas.vista-previa-resultado', [$this->historia, $emitido]))
            ->assertInertia(fn ($page) => $page->where('puedeImprimir', true));

        $this->actingAs($usuario)
            ->postJson(route('historias-clinicas.imprimir-resultado', [$this->historia, $emitido]))
            ->assertOk()
            ->assertJsonPath('impresiones', 1);
    }

    public function test_el_ticket_solo_se_imprime_con_permiso(): void
    {
        $this->actingAs($this->usuarioDeHistorias(puedeImprimir: false))
            ->get(route('historias-clinicas.ticket', $this->historia))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('HistoriasClinicas/Ticket')->where('puedeImprimir', false));

        $this->actingAs($this->usuarioDeHistorias(puedeImprimir: true))
            ->get(route('historias-clinicas.ticket', $this->historia))
            ->assertInertia(fn ($page) => $page->where('puedeImprimir', true));

        $this->actingAs($this->admin)
            ->get(route('historias-clinicas.ticket', $this->historia))
            ->assertInertia(fn ($page) => $page->where('puedeImprimir', true));
    }

    public function test_reimprimir_requiere_su_propio_permiso(): void
    {
        $emitido = $this->analisis('BRT', Diagnostico::ESTADO_EMITIDO);
        $soloImprime = $this->usuarioDeHistorias(puedeImprimir: true);

        $this->actingAs($soloImprime)
            ->postJson(route('historias-clinicas.imprimir-resultado', [$this->historia, $emitido]))
            ->assertOk()
            ->assertJsonPath('impresiones', 1);

        // Ya impreso: volver a imprimirlo es una reimpresión.
        $this->actingAs($soloImprime)
            ->postJson(route('historias-clinicas.imprimir-resultado', [$this->historia, $emitido]))
            ->assertForbidden();
        $this->assertSame(1, $emitido->diagnostico->fresh()->impresiones);

        $this->actingAs($this->usuarioDeHistorias(puedeImprimir: false, puedeReimprimir: true))
            ->postJson(route('historias-clinicas.imprimir-resultado', [$this->historia, $emitido]))
            ->assertOk()
            ->assertJsonPath('impresiones', 2);
    }

    public function test_sin_permiso_de_reimprimir_no_se_hace_la_primera_impresion_con_el(): void
    {
        $emitido = $this->analisis('BRT', Diagnostico::ESTADO_EMITIDO);

        $this->actingAs($this->usuarioDeHistorias(puedeImprimir: false, puedeReimprimir: true))
            ->postJson(route('historias-clinicas.imprimir-resultado', [$this->historia, $emitido]))
            ->assertForbidden();
        $this->assertSame(0, $emitido->diagnostico->fresh()->impresiones);
    }

    public function test_la_vista_previa_indica_si_puede_reimprimir(): void
    {
        $emitido = $this->analisis('BRT', Diagnostico::ESTADO_EMITIDO);

        $this->actingAs($this->usuarioDeHistorias(puedeImprimir: true))
            ->get(route('historias-clinicas.vista-previa-resultado', [$this->historia, $emitido]))
            ->assertInertia(fn ($page) => $page->where('puedeImprimir', true)->where('puedeReimprimir', false));

        $this->actingAs($this->admin)
            ->get(route('historias-clinicas.vista-previa-resultado', [$this->historia, $emitido]))
            ->assertInertia(fn ($page) => $page->where('puedeReimprimir', true));
    }

    /** Un análisis emitido con dos archivos en la información adicional. */
    private function conArchivos(string $clave): Muestra
    {
        Storage::fake('local');
        Storage::disk('local')->put('diagnosticos/x/placa.png', 'png');
        Storage::disk('local')->put('diagnosticos/x/datos.xlsx', 'xlsx');

        $muestra = $this->analisis($clave, Diagnostico::ESTADO_EMITIDO);
        $muestra->diagnostico->update(['extras' => ['informacion_adicional' => ['archivos' => [
            ['id' => 'a1', 'nombre' => 'placa.png', 'ruta' => 'diagnosticos/x/placa.png', 'tamano' => 3],
            ['id' => 'a2', 'nombre' => 'datos.xlsx', 'ruta' => 'diagnosticos/x/datos.xlsx', 'tamano' => 4],
        ]]]]);

        return $muestra;
    }

    public function test_el_antibiograma_imprime_sus_archivos_como_anexos(): void
    {
        $muestra = $this->conArchivos('ANTB');

        $this->vistaPrevia($muestra)
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('anexos', 2)
                ->where('anexos.0.nombre', 'placa.png')
                ->where('anexos.0.tipo', 'imagen')
                ->where('anexos.1.tipo', 'otro')
                ->where('anexos.0.url', route('historias-clinicas.anexo-resultado', [$this->historia, $muestra, 'a1'])));

        $this->actingAs($this->admin)
            ->get(route('historias-clinicas.anexo-resultado', [$this->historia, $muestra, 'a1']))
            ->assertOk();

        $this->actingAs($this->admin)
            ->get(route('historias-clinicas.anexo-resultado', [$this->historia, $muestra, 'no-existe']))
            ->assertNotFound();
    }

    public function test_los_demas_analisis_no_imprimen_anexos(): void
    {
        $muestra = $this->conArchivos('BACTG');

        $this->vistaPrevia($muestra)->assertInertia(fn ($page) => $page->where('anexos', []));

        $this->actingAs($this->admin)
            ->get(route('historias-clinicas.anexo-resultado', [$this->historia, $muestra, 'a1']))
            ->assertNotFound();
    }
}
