<?php

namespace Tests\Feature;

use App\Models\Direccion;
use App\Models\Especie;
use App\Models\Estado;
use App\Models\FuncionZootecnica;
use App\Models\HistoriaClinica;
use App\Models\Municipio;
use App\Models\Propietario;
use App\Models\Raza;
use App\Models\User;
use App\Support\ListadoHistoriasClinicas;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Columnas y orden del listado de historias clínicas: cada usuario guarda los
 * suyos y el listado los respeta.
 */
class HistoriasClinicasPreferenciasListadoTest extends TestCase
{
    use RefreshDatabase;

    private function historia(string $propietario, string $fecha): HistoriaClinica
    {
        $dueno = Propietario::create(['nombre' => $propietario]);
        $estado = Estado::where('clave', 'JAL')->firstOrFail();
        $municipio = Municipio::firstOrCreate(['nombre' => 'Guadalajara', 'estado_id' => $estado->id]);
        $direccion = Direccion::create([
            'propietario_id' => $dueno->id, 'calle' => 'Av. Central', 'colonia' => 'Centro',
            'municipio_id' => $municipio->id, 'estado_id' => $estado->id, 'codigo_postal' => '44100',
        ]);
        $especie = Especie::firstOrCreate(['nombre' => 'Bovino']);
        $raza = Raza::firstOrCreate(['nombre' => 'Holstein', 'especie_id' => $especie->id]);

        return HistoriaClinica::create([
            'propietario_id' => $dueno->id, 'direccion_id' => $direccion->id,
            'especie_id' => $especie->id, 'raza_id' => $raza->id,
            'fecha_recepcion' => $fecha, 'edad_unidad' => 'NA',
        ]);
    }

    private function usuario(): User
    {
        $user = User::factory()->create(['es_admin' => false]);
        $user->permissions()->create(['modulo' => 'historias-clinicas', 'ver' => true]);

        return $user;
    }

    /** @return array<string, mixed> */
    private function props(User $user, array $filtros = ['ejercicio' => '']): array
    {
        return $this->actingAs($user)
            ->get(route('historias-clinicas.index', $filtros))
            ->assertOk()
            ->viewData('page')['props'];
    }

    public function test_sin_preferencias_usa_las_columnas_y_el_orden_por_defecto(): void
    {
        $props = $this->props($this->usuario());

        $this->assertSame(
            ['numero_caso', 'propietario', 'explotacion', 'fecha_recepcion', 'fecha_muestra', 'estado', 'impreso', 'registro'],
            $props['preferencias']['columnas'],
        );
        $this->assertSame(['campo' => 'fecha_recepcion', 'direccion' => 'desc'], $props['preferencias']['orden']);
        foreach (['analisis', 'ejercicio', 'especie', 'funcion_zootecnica'] as $oculta) {
            $this->assertContains($oculta, array_column($props['columnasDisponibles'], 'clave'));
        }
    }

    public function test_guarda_las_columnas_del_usuario_sin_afectar_a_otros(): void
    {
        $usuario = $this->usuario();
        $otro = $this->usuario();

        $this->actingAs($usuario)
            ->from(route('historias-clinicas.index'))
            ->patch(route('historias-clinicas.preferencias-listado'), ['columnas' => ['ejercicio', 'numero_caso', 'propietario']])
            ->assertRedirect(route('historias-clinicas.index'));

        $this->assertSame(['ejercicio', 'numero_caso', 'propietario'], $this->props($usuario)['preferencias']['columnas']);
        $this->assertNotContains('ejercicio', $this->props($otro)['preferencias']['columnas']);
    }

    public function test_ordena_por_la_columna_elegida_y_lo_recuerda(): void
    {
        $usuario = $this->usuario();
        $beto = $this->historia('Beto', '2026-05-01');
        $ana = $this->historia('Ana', '2026-05-03');
        $carla = $this->historia('Carla', '2026-05-02');

        $this->assertSame([$ana->id, $carla->id, $beto->id], array_column($this->props($usuario)['historias']['data'], 'id'));

        $this->actingAs($usuario)->patch(route('historias-clinicas.preferencias-listado'), [
            'orden' => ['campo' => 'propietario', 'direccion' => 'asc'],
        ])->assertSessionHasNoErrors();

        $props = $this->props($usuario);
        $this->assertSame([$ana->id, $beto->id, $carla->id], array_column($props['historias']['data'], 'id'));
        // Ordenar no guarda las columnas: quien no las ha elegido sigue con las de por defecto.
        $this->assertContains('explotacion', $props['preferencias']['columnas']);
        $this->assertArrayNotHasKey('columnas', $usuario->fresh()->preferencias['historias_clinicas']);

        $this->actingAs($usuario)->patch(route('historias-clinicas.preferencias-listado'), [
            'orden' => ['campo' => 'propietario', 'direccion' => 'desc'],
        ]);
        $this->assertSame([$carla->id, $beto->id, $ana->id], array_column($this->props($usuario)['historias']['data'], 'id'));
    }

    public function test_restablecer_vuelve_a_los_valores_por_defecto(): void
    {
        $usuario = $this->usuario();
        $this->actingAs($usuario)->patch(route('historias-clinicas.preferencias-listado'), [
            'columnas' => ['propietario'], 'orden' => ['campo' => 'impreso', 'direccion' => 'asc'],
        ]);

        $this->actingAs($usuario)->patch(route('historias-clinicas.preferencias-listado'), ['restablecer' => true]);

        $this->assertNull($usuario->fresh()->preferencias);
        $this->assertSame(['campo' => 'fecha_recepcion', 'direccion' => 'desc'], $this->props($usuario)['preferencias']['orden']);
    }

    public function test_rechaza_columnas_u_orden_invalidos(): void
    {
        $usuario = $this->usuario();

        $this->actingAs($usuario)->patch(route('historias-clinicas.preferencias-listado'), ['columnas' => []])
            ->assertSessionHasErrors('columnas');
        $this->actingAs($usuario)->patch(route('historias-clinicas.preferencias-listado'), ['columnas' => ['inventada']])
            ->assertSessionHasErrors('columnas.0');
        $this->actingAs($usuario)->patch(route('historias-clinicas.preferencias-listado'), ['columnas' => ['propietario', 'propietario']])
            ->assertSessionHasErrors('columnas.0');
        // "Análisis" se muestra pero no se puede ordenar.
        $this->actingAs($usuario)->patch(route('historias-clinicas.preferencias-listado'), ['orden' => ['campo' => 'analisis', 'direccion' => 'asc']])
            ->assertSessionHasErrors('orden.campo');
        $this->actingAs($usuario)->patch(route('historias-clinicas.preferencias-listado'), ['orden' => ['campo' => 'propietario', 'direccion' => 'arriba']])
            ->assertSessionHasErrors('orden.direccion');

        $this->assertNull($usuario->fresh()->preferencias);
    }

    public function test_cada_columna_ordenable_funciona(): void
    {
        $usuario = $this->usuario();
        $this->historia('Ana', '2026-05-01');

        foreach (ListadoHistoriasClinicas::ordenables() as $campo) {
            $this->actingAs($usuario)->patch(route('historias-clinicas.preferencias-listado'), [
                'orden' => ['campo' => $campo, 'direccion' => 'asc'],
            ])->assertSessionHasNoErrors();

            $this->assertCount(1, $this->props($usuario)['historias']['data'], $campo);
        }
    }

    public function test_el_listado_trae_la_especie_y_la_funcion_zootecnica(): void
    {
        $historia = $this->historia('Ana', '2026-05-01');
        $funcion = FuncionZootecnica::create(['nombre' => 'Leche']);
        $historia->update(['funcion_zootecnica_id' => $funcion->id]);

        $fila = $this->props($this->usuario())['historias']['data'][0];

        $this->assertSame('Bovino', $fila['especie']['nombre']);
        $this->assertSame('Leche', $fila['funcion_zootecnica']['nombre']);
    }

    public function test_sin_permiso_de_historias_no_puede_guardar(): void
    {
        $this->actingAs(User::factory()->create(['es_admin' => false]))
            ->patch(route('historias-clinicas.preferencias-listado'), ['columnas' => ['propietario']])
            ->assertForbidden();
    }
}
