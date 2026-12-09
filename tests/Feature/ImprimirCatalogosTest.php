<?php

namespace Tests\Feature;

use App\Models\Area;
use App\Models\Metodo;
use App\Models\Norma;
use App\Models\Propietario;
use App\Models\Servicio;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/**
 * Hoja para imprimir la lista entera de cada catálogo.
 */
class ImprimirCatalogosTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['es_admin' => true]);
    }

    public static function modulos(): array
    {
        return collect([
            'areas', 'clientes', 'especies', 'estados', 'funcion-zootecnicas', 'metodos', 'municipios',
            'normas', 'productos', 'propietarios', 'pruebas', 'razas', 'servicios', 'tipos-muestra',
        ])->mapWithKeys(fn ($modulo) => [$modulo => [$modulo]])->all();
    }

    #[DataProvider('modulos')]
    public function test_cada_catalogo_tiene_su_hoja_para_imprimir(string $modulo): void
    {
        $this->actingAs($this->admin())
            ->get(route("{$modulo}.imprimir"))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Catalogos/Imprimir')
                ->where('volver', route("{$modulo}.index"))
                ->where('filtros', [])
                ->has('filas'));
    }

    #[DataProvider('modulos')]
    public function test_imprimir_requiere_permiso_de_ver(string $modulo): void
    {
        $user = User::factory()->create(['es_admin' => false]);

        $this->actingAs($user)->get(route("{$modulo}.imprimir"))->assertForbidden();

        $user->permissions()->create(['modulo' => $modulo, 'ver' => true, 'crear' => false, 'editar' => false, 'eliminar' => false]);

        $this->actingAs($user->fresh())->get(route("{$modulo}.imprimir"))->assertOk();
    }

    public function test_imprime_todos_los_registros_y_no_solo_una_pagina(): void
    {
        foreach (range(1, 40) as $i) {
            Propietario::create(['nombre' => "Nombre {$i}", 'apellidos' => 'Ruiz']);
        }

        $this->actingAs($this->admin())
            ->get(route('propietarios.imprimir', ['page' => 2]))
            ->assertInertia(fn ($page) => $page->has('filas', 40));
    }

    public function test_respeta_los_filtros_del_listado_y_los_anota(): void
    {
        $pcr = Area::create(['nombre' => 'PCR de prueba']);
        $metodo = Metodo::create(['nombre' => 'Método de prueba']);
        Servicio::create(['clave' => 'ZZ1', 'descripcion' => 'UNO', 'area_id' => $pcr->id, 'metodo_id' => $metodo->id]);
        Servicio::create(['clave' => 'ZZ2', 'descripcion' => 'DOS', 'area_id' => $pcr->id, 'activo' => false]);
        Servicio::create(['clave' => 'ZZ3', 'descripcion' => 'TRES']);
        $filtros = ['area_id' => $pcr->id, 'estado' => 'activos'];

        $this->actingAs($this->admin())
            ->get(route('servicios.imprimir', $filtros))
            ->assertInertia(fn ($page) => $page
                ->has('filas', 1)
                ->where('filas.0.1', 'ZZ1')
                ->where('filas.0.4', 'Método de prueba')
                ->where('filtros', ['Área: PCR de prueba', 'Status: Activos'])
                ->where('volver', route('servicios.index', $filtros)));
    }

    public function test_las_areas_se_pueden_filtrar_por_usuario(): void
    {
        $area = Area::create(['nombre' => 'Área con miembro']);
        Area::create(['nombre' => 'Área sin miembro']);
        $area->users()->attach(User::factory()->create(['name' => 'Xochitl Zamora']));

        $this->actingAs($this->admin())
            ->get(route('areas.imprimir', ['buscar' => 'xochitl']))
            ->assertInertia(fn ($page) => $page
                ->where('filas', [['Área con miembro', 'Xochitl Zamora']]));
    }

    public function test_la_norma_se_imprime_con_su_status(): void
    {
        Norma::create(['nombre' => 'zz Norma', 'descripcion' => 'Leyenda', 'activo' => false]);

        $this->actingAs($this->admin())
            ->get(route('normas.imprimir', ['buscar' => 'zz', 'estado' => 'inactivos']))
            ->assertInertia(fn ($page) => $page
                ->where('filas', [['zz Norma', 'Leyenda', 0, 'Inactiva']])
                ->where('filtros', ['Búsqueda: zz', 'Status: Inactivas']));
    }
}
