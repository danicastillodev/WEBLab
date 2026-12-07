<?php

namespace Tests\Feature;

use App\Models\PlantillaResultado;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Catálogo de plantillas con las que se genera el texto del resultado en la
 * captura de diagnóstico.
 */
class PlantillasResultadoTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['es_admin' => true]);
    }

    /** @return array<string, mixed> */
    private function datos(array $cambios = []): array
    {
        return array_merge([
            'nombre' => 'Aujeszky - ELISA',
            'muestra_singular' => 'SUERO SANGUINEO',
            'muestra_plural' => 'SUEROS SANGUINEOS',
            'texto' => 'A ANTICUERPOS CONTRA AUJESZKY POR LA TECNICA DE ELISA',
            'repetir_muestra' => true,
        ], $cambios);
    }

    public function test_la_migracion_trae_las_plantillas_de_serologia(): void
    {
        $this->assertDatabaseHas('plantillas_resultado', ['muestra_plural' => 'SUEROS SANGUINEOS', 'repetir_muestra' => true]);
        $this->assertDatabaseHas('plantillas_resultado', ['muestra_plural' => 'MUESTRAS DE FLUIDOS ORALES', 'repetir_muestra' => false]);
    }

    public function test_crea_edita_y_elimina_una_plantilla(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->get(route('plantillas-resultado.index'))->assertOk();

        $this->actingAs($admin)->post(route('plantillas-resultado.store'), $this->datos())
            ->assertRedirect(route('plantillas-resultado.index'));
        $plantilla = PlantillaResultado::where('nombre', 'Aujeszky - ELISA')->firstOrFail();

        $this->actingAs($admin)->patch(route('plantillas-resultado.update', $plantilla), $this->datos(['repetir_muestra' => false]))
            ->assertSessionHasNoErrors();
        $this->assertFalse($plantilla->fresh()->repetir_muestra);

        $this->actingAs($admin)->delete(route('plantillas-resultado.destroy', $plantilla));
        $this->assertModelMissing($plantilla);
    }

    public function test_valida_los_campos_y_el_nombre_unico(): void
    {
        $admin = $this->admin();
        $this->actingAs($admin)->post(route('plantillas-resultado.store'), $this->datos());

        $this->actingAs($admin)
            ->post(route('plantillas-resultado.store'), $this->datos(['muestra_plural' => '', 'texto' => '']))
            ->assertSessionHasErrors(['nombre', 'muestra_plural', 'texto']);
    }

    public function test_requiere_permiso_del_modulo(): void
    {
        $this->actingAs(User::factory()->create(['es_admin' => false]))
            ->get(route('plantillas-resultado.index'))
            ->assertForbidden();
    }
}
