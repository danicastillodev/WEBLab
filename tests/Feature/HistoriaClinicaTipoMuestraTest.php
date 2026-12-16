<?php

namespace Tests\Feature;

use App\Models\Direccion;
use App\Models\Especie;
use App\Models\Estado;
use App\Models\Explotacion;
use App\Models\FuncionZootecnica;
use App\Models\Muestra;
use App\Models\Municipio;
use App\Models\Propietario;
use App\Models\Raza;
use App\Models\Servicio;
use App\Models\TipoMuestra;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * El "Tipo de muestra" de cada análisis en el alta de una historia clínica
 * sale de los tipos de muestra elegidos para ese servicio en el catálogo de
 * análisis, no de los productos.
 */
class HistoriaClinicaTipoMuestraTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['es_admin' => true]);
    }

    /** @return array<string, mixed> */
    private function datosHistoria(array $muestra): array
    {
        $propietario = Propietario::create(['nombre' => 'Ana', 'apellidos' => 'Pérez']);
        $estado = Estado::where('clave', 'JAL')->firstOrFail();
        $municipio = Municipio::firstOrCreate(['nombre' => 'Guadalajara', 'estado_id' => $estado->id]);
        $direccion = Direccion::create([
            'propietario_id' => $propietario->id, 'calle' => 'Av. Central',
            'numero_exterior' => '10', 'colonia' => 'Centro',
            'municipio_id' => $municipio->id, 'estado_id' => $estado->id,
            'codigo_postal' => '44100',
        ]);
        $explotacion = Explotacion::create([
            'propietario_id' => $propietario->id, 'nombre' => 'Rancho Uno',
            'estado_id' => $estado->id, 'municipio_id' => $municipio->id,
        ]);
        $especie = Especie::firstOrCreate(['nombre' => 'Ave']);
        $raza = Raza::firstOrCreate(['nombre' => 'Leghorn', 'especie_id' => $especie->id]);
        $funcion = FuncionZootecnica::firstOrCreate(['nombre' => 'POSTURA']);
        $funcion->especies()->syncWithoutDetaching([$especie->id]);

        return [
            'propietario_id' => $propietario->id,
            'direccion_id' => $direccion->id,
            'explotacion_id' => $explotacion->id,
            'especie_id' => $especie->id,
            'raza_id' => $raza->id,
            'funcion_zootecnica_id' => $funcion->id,
            'fecha_recepcion' => now()->toDateString(),
            'fecha_muestra' => now()->toDateString(),
            'edad_unidad' => 'NA',
            'muestras' => [array_merge(['cantidad' => 1], $muestra)],
        ];
    }

    public function test_cada_servicio_ofrece_sus_tipos_de_muestra(): void
    {
        $suero = TipoMuestra::create(['nombre' => 'SUERO']);
        TipoMuestra::create(['nombre' => 'AGUA']);
        $servicio = Servicio::create(['clave' => 'COPRO', 'descripcion' => 'Coprológico', 'activo' => true]);
        $servicio->tiposMuestra()->attach($suero);

        $respuesta = $this->actingAs($this->admin())
            ->get(route('historias-clinicas.create'))
            ->assertOk();

        $servicios = collect($respuesta->viewData('page')['props']['servicios']);
        $tipos = $servicios->firstWhere('id', $servicio->id)['tipos_muestra'];

        $this->assertSame(['SUERO'], array_column($tipos, 'nombre'));
    }

    public function test_guarda_el_tipo_de_muestra_del_servicio(): void
    {
        $suero = TipoMuestra::create(['nombre' => 'SUERO']);
        $servicio = Servicio::create(['clave' => 'COPRO', 'descripcion' => 'Coprológico', 'activo' => true]);
        $servicio->tiposMuestra()->attach($suero);

        $this->actingAs($this->admin())
            ->post(route('historias-clinicas.store'), $this->datosHistoria([
                'servicio_id' => $servicio->id, 'tipos_muestra' => [['id' => $suero->id, 'cantidad' => 1]],
            ]))
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $this->assertDatabaseHas('muestras', ['servicio_id' => $servicio->id, 'tipo_muestra_id' => $suero->id]);
    }

    public function test_el_medico_de_muestra_es_opcional_aun_en_un_pcr_de_influenza_aviar(): void
    {
        $servicio = Servicio::create(['clave' => 'PCR10', 'descripcion' => 'INFLUENZA AVIAR PCR', 'activo' => true]);
        $datos = $this->datosHistoria(['servicio_id' => $servicio->id]);

        $this->actingAs($this->admin())
            ->post(route('historias-clinicas.store'), $datos)
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('historias_clinicas', ['medico_muestra' => null]);

        $this->actingAs($this->admin())
            ->post(route('historias-clinicas.store'), [...$datos, 'medico_muestra' => 'MVZ Juan López'])
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('historias_clinicas', ['medico_muestra' => 'MVZ Juan López']);
    }

    public function test_la_edad_se_puede_capturar_en_semanas(): void
    {
        $servicio = Servicio::create(['clave' => 'COPRO', 'descripcion' => 'Coprológico', 'activo' => true]);
        $datos = $this->datosHistoria(['servicio_id' => $servicio->id]);

        $this->actingAs($this->admin())
            ->post(route('historias-clinicas.store'), [...$datos, 'edad_unidad' => 'Semanas', 'edad_valor' => 6])
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('historias_clinicas', ['edad_unidad' => 'Semanas', 'edad_valor' => 6]);

        $this->actingAs($this->admin())
            ->post(route('historias-clinicas.store'), [...$datos, 'edad_unidad' => 'Quincenas', 'edad_valor' => 2])
            ->assertSessionHasErrors('edad_unidad');
    }

    public function test_otros_analisis_no_requieren_medico_de_muestra(): void
    {
        $servicio = Servicio::create(['clave' => 'PCR03', 'descripcion' => 'INFLUENZA PORCINA PCR', 'activo' => true]);

        $this->actingAs($this->admin())
            ->post(route('historias-clinicas.store'), $this->datosHistoria(['servicio_id' => $servicio->id]))
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('historias_clinicas', ['medico_muestra' => null]);
    }

    public function test_propietario_y_direccion_son_obligatorios(): void
    {
        $servicio = Servicio::create(['clave' => 'COPRO', 'descripcion' => 'Coprológico', 'activo' => true]);
        $datos = $this->datosHistoria(['servicio_id' => $servicio->id]);
        unset($datos['propietario_id'], $datos['direccion_id']);

        $this->actingAs($this->admin())
            ->post(route('historias-clinicas.store'), $datos)
            ->assertSessionHasErrors(['propietario_id', 'direccion_id']);

        $this->assertDatabaseCount('historias_clinicas', 0);
    }

    public function test_rechaza_una_funcion_zootecnica_que_no_es_de_la_especie(): void
    {
        $servicio = Servicio::create(['clave' => 'COPRO', 'descripcion' => 'Coprológico', 'activo' => true]);
        $datos = $this->datosHistoria(['servicio_id' => $servicio->id]);
        $datos['funcion_zootecnica_id'] = FuncionZootecnica::where('nombre', 'LIDIA')->value('id');

        $this->actingAs($this->admin())
            ->post(route('historias-clinicas.store'), $datos)
            ->assertSessionHasErrors('funcion_zootecnica_id');

        $this->assertDatabaseCount('historias_clinicas', 0);
    }

    public function test_la_explotacion_es_opcional(): void
    {
        $servicio = Servicio::create(['clave' => 'COPRO', 'descripcion' => 'Coprológico', 'activo' => true]);
        $datos = $this->datosHistoria(['servicio_id' => $servicio->id]);
        $datos['explotacion_id'] = '';

        $this->actingAs($this->admin())
            ->post(route('historias-clinicas.store'), $datos)
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $this->assertDatabaseHas('historias_clinicas', ['propietario_id' => $datos['propietario_id'], 'explotacion_id' => null]);
    }

    public function test_rechaza_un_tipo_de_muestra_que_no_es_del_servicio(): void
    {
        $suero = TipoMuestra::create(['nombre' => 'SUERO']);
        $agua = TipoMuestra::create(['nombre' => 'AGUA']);
        $servicio = Servicio::create(['clave' => 'COPRO', 'descripcion' => 'Coprológico', 'activo' => true]);
        $servicio->tiposMuestra()->attach($suero);

        $this->actingAs($this->admin())
            ->post(route('historias-clinicas.store'), $this->datosHistoria([
                'servicio_id' => $servicio->id, 'tipos_muestra' => [['id' => $agua->id, 'cantidad' => 1]],
            ]))
            ->assertSessionHasErrors('muestras.0.tipos_muestra.0.id');

        $this->assertDatabaseCount('muestras', 0);
    }

    public function test_un_analisis_guarda_varios_tipos_de_muestra_en_orden(): void
    {
        $suero = TipoMuestra::create(['nombre' => 'SUERO']);
        $heces = TipoMuestra::create(['nombre' => 'HECES']);
        $servicio = Servicio::create(['clave' => 'COPRO', 'descripcion' => 'Coprológico', 'activo' => true]);
        $servicio->tiposMuestra()->attach([$suero->id, $heces->id]);

        $this->actingAs($this->admin())
            ->post(route('historias-clinicas.store'), $this->datosHistoria([
                'servicio_id' => $servicio->id, 'tipos_muestra' => [['id' => $heces->id, 'cantidad' => 4], ['id' => $suero->id, 'cantidad' => 2]],
            ]))
            ->assertSessionHasNoErrors();

        $muestra = Muestra::firstOrFail();
        // El primero también queda como el tipo de muestra del análisis.
        $this->assertSame($heces->id, $muestra->tipo_muestra_id);
        $this->assertSame(['HECES', 'SUERO'], $muestra->tiposMuestra->pluck('nombre')->all());
        // Cada tipo guarda su cantidad y la del análisis es la suma.
        $this->assertSame([4, 2], $muestra->tiposMuestra->pluck('pivot.cantidad')->map(fn ($c) => (int) $c)->all());
        $this->assertSame(6, (int) $muestra->cantidad);

        $this->actingAs($this->admin())
            ->get(route('historias-clinicas.edit', $muestra->historia_clinica_id))
            ->assertInertia(fn ($page) => $page
                ->where('historia.muestras.0.tipos_muestra.0.id', $heces->id)
                ->where('historia.muestras.0.tipos_muestra.1.id', $suero->id)
                ->where('historia.muestras.0.tipos_muestra.1.pivot.cantidad', 2));
    }

    public function test_rechaza_un_tipo_de_muestra_repetido(): void
    {
        $suero = TipoMuestra::create(['nombre' => 'SUERO']);
        $servicio = Servicio::create(['clave' => 'COPRO', 'descripcion' => 'Coprológico', 'activo' => true]);
        $servicio->tiposMuestra()->attach($suero);

        $this->actingAs($this->admin())
            ->post(route('historias-clinicas.store'), $this->datosHistoria([
                'servicio_id' => $servicio->id, 'tipos_muestra' => [['id' => $suero->id, 'cantidad' => 1], ['id' => $suero->id, 'cantidad' => 1]],
            ]))
            ->assertSessionHasErrors('muestras.0.tipos_muestra.1.id');

        $this->assertDatabaseCount('muestras', 0);
    }

    public function test_dos_analisis_distintos_pueden_llevar_el_mismo_tipo_de_muestra(): void
    {
        $suero = TipoMuestra::create(['nombre' => 'SUERO']);
        $copro = Servicio::create(['clave' => 'COPRO', 'descripcion' => 'Coprológico', 'activo' => true]);
        $hem = Servicio::create(['clave' => 'HEM', 'descripcion' => 'Hemograma', 'activo' => true]);
        $copro->tiposMuestra()->attach($suero);
        $hem->tiposMuestra()->attach($suero);

        $datos = $this->datosHistoria(['servicio_id' => $copro->id, 'tipos_muestra' => [['id' => $suero->id, 'cantidad' => 2]]]);
        $datos['muestras'][] = ['servicio_id' => $hem->id, 'cantidad' => 1, 'tipos_muestra' => [['id' => $suero->id, 'cantidad' => 3]]];

        $this->actingAs($this->admin())
            ->post(route('historias-clinicas.store'), $datos)
            ->assertSessionHasNoErrors();

        $this->assertDatabaseCount('muestras', 2);
        $this->assertSame(2, DB::table('muestra_tipo_muestra')->where('tipo_muestra_id', $suero->id)->count());
    }

    public function test_cada_tipo_de_muestra_requiere_una_cantidad_valida(): void
    {
        $suero = TipoMuestra::create(['nombre' => 'SUERO']);
        $servicio = Servicio::create(['clave' => 'COPRO', 'descripcion' => 'Coprológico', 'activo' => true]);
        $servicio->tiposMuestra()->attach($suero);

        $this->actingAs($this->admin())
            ->post(route('historias-clinicas.store'), $this->datosHistoria([
                'servicio_id' => $servicio->id, 'tipos_muestra' => [['id' => $suero->id, 'cantidad' => 0]],
            ]))
            ->assertSessionHasErrors('muestras.0.tipos_muestra.0.cantidad');

        $this->assertDatabaseCount('muestras', 0);
    }

    public function test_agrega_un_tipo_de_muestra_nuevo_al_analisis_desde_la_historia(): void
    {
        $servicio = Servicio::create(['clave' => 'COPRO', 'descripcion' => 'Coprológico', 'activo' => true]);

        $this->actingAs($this->admin())
            ->postJson(route('historias-clinicas.store-tipo-muestra'), ['nombre' => '  heces frescas ', 'servicio_id' => $servicio->id])
            ->assertOk()
            ->assertJsonPath('nombre', 'HECES FRESCAS');

        $tipo = TipoMuestra::where('nombre', 'HECES FRESCAS')->firstOrFail();
        $this->assertNull($tipo->prueba_id);
        $this->assertTrue($servicio->tiposMuestra()->whereKey($tipo->id)->exists());
    }

    public function test_reutiliza_un_tipo_de_muestra_que_ya_existe(): void
    {
        $suero = TipoMuestra::create(['nombre' => 'SUERO']);
        $copro = Servicio::create(['clave' => 'COPRO', 'descripcion' => 'Coprológico', 'activo' => true]);
        $hem = Servicio::create(['clave' => 'HEM', 'descripcion' => 'Hemograma', 'activo' => true]);
        $hem->tiposMuestra()->attach($suero);

        foreach ([$copro, $hem] as $servicio) {
            $this->actingAs($this->admin())
                ->postJson(route('historias-clinicas.store-tipo-muestra'), ['nombre' => 'suero', 'servicio_id' => $servicio->id])
                ->assertOk()
                ->assertJsonPath('id', $suero->id);
        }

        $this->assertSame(1, TipoMuestra::where('nombre', 'SUERO')->count());
        $this->assertSame(1, $copro->tiposMuestra()->count());
        $this->assertSame(1, $hem->tiposMuestra()->count());
    }

    public function test_el_tipo_de_muestra_nuevo_requiere_nombre_y_analisis(): void
    {
        $this->actingAs($this->admin())
            ->postJson(route('historias-clinicas.store-tipo-muestra'), ['nombre' => ' '])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['nombre', 'servicio_id']);
    }

    public function test_agregar_un_tipo_de_muestra_requiere_permiso_de_crear_historias(): void
    {
        $servicio = Servicio::create(['clave' => 'COPRO', 'descripcion' => 'Coprológico', 'activo' => true]);

        $this->actingAs(User::factory()->create(['es_admin' => false]))
            ->postJson(route('historias-clinicas.store-tipo-muestra'), ['nombre' => 'HECES', 'servicio_id' => $servicio->id])
            ->assertForbidden();

        $this->assertSame(0, TipoMuestra::where('nombre', 'HECES')->count());
    }
}
