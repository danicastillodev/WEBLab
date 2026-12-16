<?php

namespace Tests\Feature;

use App\Models\Diagnostico;
use App\Models\Direccion;
use App\Models\Especie;
use App\Models\Estado;
use App\Models\Explotacion;
use App\Models\HistoriaClinica;
use App\Models\Municipio;
use App\Models\Propietario;
use App\Models\Raza;
use App\Models\Servicio;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Filtros del listado de historias clínicas: ejercicio, estado e impreso.
 * El listado también muestra quién registró cada historia, así que la relación
 * tiene que llegar cargada a la vista.
 */
class HistoriasClinicasFiltrosTest extends TestCase
{
    use RefreshDatabase;

    private function historia(array $atributos = []): HistoriaClinica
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
        $especie = Especie::firstOrCreate(['nombre' => 'Bovino']);
        $raza = Raza::firstOrCreate(['nombre' => 'Holstein', 'especie_id' => $especie->id]);

        return HistoriaClinica::create(array_merge([
            'propietario_id' => $propietario->id,
            'direccion_id' => $direccion->id,
            'especie_id' => $especie->id,
            'raza_id' => $raza->id,
            'fecha_recepcion' => '2026-05-05',
            'edad_unidad' => 'NA',
        ], $atributos));
    }

    /**
     * @param  array<string, mixed>  $filtros
     * @return list<int>
     */
    private function idsListados(array $filtros): array
    {
        $respuesta = $this->actingAs(User::factory()->create(['es_admin' => true]))
            ->get(route('historias-clinicas.index', $filtros))
            ->assertOk();

        $historias = $respuesta->viewData('page')['props']['historias']['data'];

        return array_column($historias, 'id');
    }

    public function test_marca_las_historias_con_al_menos_un_analisis_emitido(): void
    {
        $sinAnalisis = $this->historia();
        $enProceso = $this->historia();
        $conEmitido = $this->historia();
        $servicio = Servicio::create(['clave' => 'BRT', 'descripcion' => 'Brucella', 'activo' => true]);

        foreach ([[$enProceso, Diagnostico::ESTADO_EN_PROCESO], [$conEmitido, Diagnostico::ESTADO_EMITIDO], [$conEmitido, Diagnostico::ESTADO_EN_PROCESO]] as [$historia, $estado]) {
            $muestra = $historia->muestras()->create(['servicio_id' => $servicio->id, 'cantidad' => 1]);
            Diagnostico::create(['muestra_id' => $muestra->id, 'estado' => $estado, 'fecha_realizacion' => '2026-05-06']);
        }

        $historias = collect($this->actingAs(User::factory()->create(['es_admin' => true]))
            ->get(route('historias-clinicas.index', ['ejercicio' => 2026]))
            ->viewData('page')['props']['historias']['data'])
            ->pluck('tiene_resultados', 'id');

        $this->assertFalse((bool) $historias[$sinAnalisis->id]);
        $this->assertFalse((bool) $historias[$enProceso->id]);
        $this->assertTrue((bool) $historias[$conEmitido->id]);
    }

    public function test_filtra_por_ejercicio(): void
    {
        $de2025 = $this->historia(['fecha_recepcion' => '2025-05-05']);
        $de2026 = $this->historia(['fecha_recepcion' => '2026-05-05']);

        $this->assertSame([$de2025->id], $this->idsListados(['ejercicio' => 2025]));
        $this->assertSame([$de2026->id], $this->idsListados(['ejercicio' => 2026]));
    }

    public function test_filtra_por_estado(): void
    {
        $pendiente = $this->historia();
        $concluida = $this->historia(['estado' => HistoriaClinica::ESTADO_CONCLUIDA]);

        $this->assertSame([$pendiente->id], $this->idsListados(['estado' => HistoriaClinica::ESTADO_PENDIENTE]));
        $this->assertSame([$concluida->id], $this->idsListados(['estado' => HistoriaClinica::ESTADO_CONCLUIDA]));
    }

    public function test_filtra_por_impreso(): void
    {
        $sinImprimir = $this->historia();
        $parcial = $this->historia(['impreso' => HistoriaClinica::IMPRESO_PARCIAL]);

        $this->assertSame([$sinImprimir->id], $this->idsListados(['impreso' => HistoriaClinica::IMPRESO_NO]));
        $this->assertSame([$parcial->id], $this->idsListados(['impreso' => HistoriaClinica::IMPRESO_PARCIAL]));
    }

    /**
     * Un valor fuera del catálogo se ignora en vez de vaciar el listado.
     */
    public function test_ignora_un_estado_que_no_existe(): void
    {
        $historia = $this->historia();

        $this->assertSame([$historia->id], $this->idsListados(['estado' => 'inventado']));
    }

    public function test_el_listado_incluye_quien_registro_la_historia(): void
    {
        $usuario = User::factory()->create(['es_admin' => true, 'name' => 'Lupita Ramírez']);

        $this->actingAs($usuario);
        $this->historia();

        $respuesta = $this->actingAs($usuario)
            ->get(route('historias-clinicas.index', ['ejercicio' => 2026]))
            ->assertOk();

        $historias = $respuesta->viewData('page')['props']['historias']['data'];

        $this->assertSame('Lupita Ramírez', $historias[0]['creado_por']['name']);
    }

    public function test_el_listado_incluye_la_explotacion_y_la_fecha_de_muestra(): void
    {
        $historia = $this->historia(['fecha_muestra' => '2026-05-04']);
        $explotacion = Explotacion::create([
            'propietario_id' => $historia->propietario_id, 'nombre' => 'Granja La Esperanza',
        ]);
        $historia->update(['explotacion_id' => $explotacion->id]);

        $respuesta = $this->actingAs(User::factory()->create(['es_admin' => true]))
            ->get(route('historias-clinicas.index', ['ejercicio' => 2026]))
            ->assertOk();

        $fila = $respuesta->viewData('page')['props']['historias']['data'][0];
        $this->assertSame('Granja La Esperanza', $fila['explotacion']['nombre']);
        $this->assertStringStartsWith('2026-05-04', (string) $fila['fecha_muestra']);
    }

    /**
     * El botón "Todas" manda los filtros vacíos: no debe redirigir al filtro
     * de hoy, sino listar todas las historias, paginadas.
     */
    public function test_con_los_filtros_vacios_lista_todas_paginadas(): void
    {
        $historias = collect(range(1, 16))->map(fn ($i) => $this->historia([
            'fecha_recepcion' => now()->subDays($i)->toDateString(),
            'impreso' => $i % 2 ? HistoriaClinica::IMPRESO_NO : HistoriaClinica::IMPRESO_PARCIAL,
        ]));

        $filtrosVacios = array_fill_keys([
            'fecha_desde', 'fecha_hasta', 'propietario', 'numero_caso',
            'especie_id', 'ejercicio', 'estado', 'impreso',
        ], '');

        app()->setLocale('es');

        $respuesta = $this->actingAs(User::factory()->create(['es_admin' => true]))
            ->get(route('historias-clinicas.index', $filtrosVacios))
            ->assertOk();

        $pagina = $respuesta->viewData('page')['props']['historias'];
        $this->assertSame($historias->count(), $pagina['total']);
        $this->assertCount(15, $pagina['data']);

        // Los enlaces de paginación salen traducidos, no como la clave.
        $etiquetas = array_column($pagina['links'], 'label');
        $this->assertSame('&laquo; Anterior', $etiquetas[0]);
        $this->assertSame('Siguiente &raquo;', end($etiquetas));
    }

    /**
     * Sin parámetros se listan las historias que no están concluidas ni canceladas, sin
     * importar la fecha, pero los filtros llegan vacíos para empezar una búsqueda.
     */
    public function test_sin_filtros_lista_las_no_concluidas_ni_canceladas_con_los_filtros_vacios(): void
    {
        $pendiente = $this->historia(['fecha_recepcion' => now()->subYear()]);
        $parcial = $this->historia(['fecha_recepcion' => now()->subDay(), 'estado' => HistoriaClinica::ESTADO_RESULTADO_PARCIAL, 'impreso' => HistoriaClinica::IMPRESO_PARCIAL]);
        $this->historia(['fecha_recepcion' => now(), 'estado' => HistoriaClinica::ESTADO_CONCLUIDA]);
        $this->historia(['fecha_recepcion' => now(), 'estado' => HistoriaClinica::ESTADO_CANCELADA]);

        $respuesta = $this->actingAs(User::factory()->create(['es_admin' => true]))
            ->get(route('historias-clinicas.index'))
            ->assertOk();

        $props = $respuesta->viewData('page')['props'];
        $this->assertEqualsCanonicalizing([$pendiente->id, $parcial->id], array_column($props['historias']['data'], 'id'));
        $this->assertTrue($props['porDefecto']);
        $this->assertSame([''], array_values(array_unique($props['filtros'])));
    }

    public function test_el_listado_incluye_la_descripcion_de_los_analisis(): void
    {
        $historia = $this->historia();
        foreach (['BRT', 'COPRO'] as $clave) {
            $servicio = Servicio::create(['clave' => $clave, 'descripcion' => "Análisis {$clave}", 'activo' => true]);
            $historia->muestras()->create(['servicio_id' => $servicio->id, 'cantidad' => 1]);
        }

        $respuesta = $this->actingAs(User::factory()->create(['es_admin' => true]))
            ->get(route('historias-clinicas.index', ['ejercicio' => 2026]))
            ->assertOk();

        $muestras = $respuesta->viewData('page')['props']['historias']['data'][0]['muestras'];
        $this->assertSame(['Análisis BRT', 'Análisis COPRO'], array_column(array_column($muestras, 'servicio'), 'descripcion'));
    }
}
