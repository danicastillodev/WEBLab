<?php

namespace Tests\Feature;

use App\Models\Area;
use App\Models\Cliente;
use App\Models\Especie;
use App\Models\Estado;
use App\Models\FuncionZootecnica;
use App\Models\Metodo;
use App\Models\Municipio;
use App\Models\Norma;
use App\Models\Producto;
use App\Models\Propietario;
use App\Models\Prueba;
use App\Models\Raza;
use App\Models\Servicio;
use App\Models\TipoMuestra;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/**
 * Pantalla "Ver" de cada catálogo y regla común de eliminación: sólo se
 * elimina un registro que nada importante usa.
 */
class CatalogosVerYEliminarTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['es_admin' => true]);
    }

    /**
     * ruta => [componente, fábrica del registro]
     */
    public static function catalogos(): array
    {
        return [
            'areas' => ['areas', 'Catalogos/Areas/Show', fn () => Area::create(['nombre' => 'PCR', 'perfil_diagnostico' => 'pcr'])],
            'estados' => ['estados', 'Catalogos/Estados/Show', fn () => Estado::create(['nombre' => 'Estado de prueba', 'clave' => 'ZZZ'])],
            'municipios' => ['municipios', 'Catalogos/Municipios/Show', fn () => Municipio::create(['nombre' => 'Municipio de prueba', 'estado_id' => Estado::create(['nombre' => 'Estado de prueba', 'clave' => 'ZZZ'])->id])],
            'especies' => ['especies', 'Catalogos/Especies/Show', fn () => Especie::create(['nombre' => 'Bovino'])],
            'razas' => ['razas', 'Catalogos/Razas/Show', fn () => Raza::create(['nombre' => 'Holstein'])],
            'pruebas' => ['pruebas', 'Catalogos/Pruebas/Show', fn () => Prueba::create(['nombre' => 'Brucelosis'])],
            'funcion-zootecnicas' => ['funcion-zootecnicas', 'Catalogos/FuncionZootecnicas/Show', fn () => FuncionZootecnica::create(['nombre' => 'Leche'])],
            'metodos' => ['metodos', 'Catalogos/Metodos/Show', fn () => Metodo::create(['nombre' => 'ELISA'])],
            'tipos-muestra' => ['tipos-muestra', 'Catalogos/TiposMuestra/Show', fn () => TipoMuestra::create(['nombre' => 'SUERO'])],
            'normas' => ['normas', 'Catalogos/Normas/Show', fn () => Norma::create(['nombre' => 'ema A'])],
            'servicios' => ['servicios', 'Catalogos/Servicios/Show', fn () => Servicio::create(['clave' => 'BTA24', 'descripcion' => 'BACTER. AGUAS'])],
            'productos' => ['productos', 'Catalogos/Productos/Show', fn () => Producto::create(['nombre' => 'Análisis', 'precio_unitario' => 100, 'unidad_precio' => 'muestra'])],
            'propietarios' => ['propietarios', 'Catalogos/Propietarios/Show', fn () => Propietario::create(['nombre' => 'Ana', 'apellidos' => 'Ruiz'])],
            'clientes' => ['clientes', 'Catalogos/Clientes/Show', fn () => Cliente::create([
                'nombre' => 'RANCHO', 'rfc' => 'XAXX010101000', 'telefono' => '3311111111', 'calle' => 'Uno',
                'numero_exterior' => '1', 'colonia' => 'Centro', 'codigo_postal' => '45000',
                'estado_id' => ($e = Estado::create(['nombre' => 'Estado de prueba', 'clave' => 'ZZZ']))->id,
                'municipio_id' => Municipio::create(['nombre' => 'Municipio de prueba', 'estado_id' => $e->id])->id,
            ])],
        ];
    }

    #[DataProvider('catalogos')]
    public function test_la_pantalla_ver_muestra_el_registro_y_sus_asociaciones(string $ruta, string $componente, \Closure $crear): void
    {
        $registro = $crear();

        $this->actingAs($this->admin())
            ->get(route("{$ruta}.show", $registro))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component($componente)
                ->has('asociaciones')
                ->where('bloqueos_eliminar', []));
    }

    #[DataProvider('catalogos')]
    public function test_se_elimina_un_registro_sin_asociaciones(string $ruta, string $componente, \Closure $crear): void
    {
        $registro = $crear();

        $this->actingAs($this->admin())
            ->delete(route("{$ruta}.destroy", $registro))
            ->assertRedirect(route("{$ruta}.index"))
            ->assertSessionHas('success');

        $this->assertModelMissing($registro);
    }

    public static function asociados(): array
    {
        return [
            'metodo con análisis' => ['metodos', function () {
                $metodo = Metodo::create(['nombre' => 'ELISA']);
                Servicio::create(['clave' => 'X1', 'descripcion' => 'X', 'metodo_id' => $metodo->id]);

                return $metodo;
            }],
            'area con análisis' => ['areas', function () {
                $area = Area::create(['nombre' => 'PCR', 'perfil_diagnostico' => 'pcr']);
                Servicio::create(['clave' => 'X1', 'descripcion' => 'X', 'area_id' => $area->id]);

                return $area;
            }],
            'especie con razas' => ['especies', function () {
                $especie = Especie::create(['nombre' => 'Bovino']);
                Raza::create(['nombre' => 'Holstein', 'especie_id' => $especie->id]);

                return $especie;
            }],
            'estado con municipios' => ['estados', function () {
                $estado = Estado::create(['nombre' => 'Estado de prueba', 'clave' => 'ZZZ']);
                Municipio::create(['nombre' => 'Municipio de prueba', 'estado_id' => $estado->id]);

                return $estado;
            }],
            'tipo de muestra en un análisis' => ['tipos-muestra', function () {
                $tipo = TipoMuestra::create(['nombre' => 'SUERO']);
                Servicio::create(['clave' => 'X1', 'descripcion' => 'X'])->tiposMuestra()->attach($tipo);

                return $tipo;
            }],
            'análisis con productos' => ['servicios', function () {
                $servicio = Servicio::create(['clave' => 'X1', 'descripcion' => 'X']);
                Producto::create(['nombre' => 'P', 'servicio_id' => $servicio->id, 'precio_unitario' => 1, 'unidad_precio' => 'muestra']);

                return $servicio;
            }],
            'producto de una prueba' => ['productos', function () {
                $producto = Producto::create(['nombre' => 'P', 'precio_unitario' => 1, 'unidad_precio' => 'muestra']);
                Prueba::create(['nombre' => 'Brucelosis', 'producto_id' => $producto->id]);

                return $producto;
            }],
        ];
    }

    #[DataProvider('asociados')]
    public function test_no_se_elimina_un_registro_con_asociaciones(string $ruta, \Closure $crear): void
    {
        $registro = $crear();
        $admin = $this->admin();

        $this->actingAs($admin)
            ->get(route("{$ruta}.show", $registro))
            ->assertInertia(fn ($page) => $page->has('bloqueos_eliminar', 1));

        $this->from(route("{$ruta}.show", $registro))
            ->delete(route("{$ruta}.destroy", $registro))
            ->assertRedirect(route("{$ruta}.show", $registro))
            ->assertSessionHas('error');

        $this->assertModelExists($registro);
    }

    public function test_el_listado_indica_que_filas_no_se_pueden_eliminar(): void
    {
        $libre = Metodo::create(['nombre' => 'ELISA']);
        $usado = Metodo::create(['nombre' => 'PCR']);
        Servicio::create(['clave' => 'X1', 'descripcion' => 'X', 'metodo_id' => $usado->id]);

        $this->actingAs($this->admin())
            ->get(route('metodos.index'))
            ->assertInertia(fn ($page) => $page
                ->where('metodos.data.0.nombre', 'ELISA')
                ->where('metodos.data.0.bloqueos_eliminar', [])
                ->where('metodos.data.1.bloqueos_eliminar', ['Análisis (1)']));
    }

    public function test_ver_requiere_permiso_de_ver_y_eliminar_el_de_eliminar(): void
    {
        $metodo = Metodo::create(['nombre' => 'ELISA']);
        $user = User::factory()->create(['es_admin' => false]);
        $user->permissions()->create(['modulo' => 'metodos', 'ver' => true, 'crear' => false, 'editar' => false, 'eliminar' => false]);

        $this->actingAs($user->fresh())->get(route('metodos.show', $metodo))->assertOk();
        $this->delete(route('metodos.destroy', $metodo))->assertForbidden();
        $this->assertModelExists($metodo);
    }

    public function test_la_matriz_de_permisos_incluye_editar_y_eliminar(): void
    {
        $user = User::factory()->create(['es_admin' => false]);
        $user->permissions()->create(['modulo' => 'metodos', 'ver' => true, 'crear' => false, 'editar' => true, 'eliminar' => false]);

        $this->assertSame(
            ['ver' => true, 'crear' => false, 'editar' => true, 'eliminar' => false],
            array_map('boolval', $user->fresh()->matrizDePermisos()['metodos']),
        );
    }
}
