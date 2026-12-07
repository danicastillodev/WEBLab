<?php

namespace Tests\Feature;

use App\Models\Especie;
use App\Models\Estado;
use App\Models\Metodo;
use App\Models\Municipio;
use App\Models\Raza;
use App\Models\TipoMuestra;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BusquedaCatalogosTest extends TestCase
{
    use RefreshDatabase;

    private function nombres(string $ruta, string $prop, string $buscar): array
    {
        $admin = User::factory()->create(['es_admin' => true]);

        return collect(
            $this->actingAs($admin)
                ->get(route($ruta, ['buscar' => $buscar]))
                ->assertOk()
                ->viewData('page')['props'][$prop]['data']
        )->pluck('nombre')->sort()->values()->all();
    }

    public function test_busca_estados_por_nombre_o_clave(): void
    {
        Estado::create(['nombre' => 'Xalandia', 'clave' => 'XQA']);
        Estado::create(['nombre' => 'Yorvania', 'clave' => 'XQB']);

        $this->assertSame(['Xalandia'], $this->nombres('estados.index', 'estados', 'xaland'));
        $this->assertSame(['Yorvania'], $this->nombres('estados.index', 'estados', 'xqb'));
    }

    public function test_busca_razas_por_nombre_y_especie(): void
    {
        $quimerino = Especie::create(['nombre' => 'Quimerino']);
        $grifonte = Especie::create(['nombre' => 'Grifonte']);
        Raza::create(['nombre' => 'Zuldrena', 'especie_id' => $quimerino->id]);
        Raza::create(['nombre' => 'Zarpana', 'especie_id' => $quimerino->id]);
        Raza::create(['nombre' => 'Zorvilla', 'especie_id' => $grifonte->id]);

        $this->assertSame(['Zarpana', 'Zuldrena'], $this->nombres('razas.index', 'razas', 'quimerino'));
        // Cada palabra debe coincidir en algún campo.
        $this->assertSame(['Zuldrena'], $this->nombres('razas.index', 'razas', 'quimerino zul'));
    }

    public function test_busca_municipios_por_su_estado(): void
    {
        $xalandia = Estado::create(['nombre' => 'Xalandia', 'clave' => 'XQA']);
        $yorvania = Estado::create(['nombre' => 'Yorvania', 'clave' => 'XQB']);
        Municipio::create(['nombre' => 'Pueblo Uno', 'estado_id' => $xalandia->id]);
        Municipio::create(['nombre' => 'Pueblo Dos', 'estado_id' => $yorvania->id]);

        $this->assertSame(['Pueblo Dos'], $this->nombres('municipios.index', 'municipios', 'yorvania'));
    }

    public function test_la_busqueda_de_tipos_de_muestra_respeta_el_catalogo_general(): void
    {
        TipoMuestra::create(['nombre' => 'Suero']);
        TipoMuestra::create(['nombre' => 'Sangre']);

        $this->assertSame(['Suero'], $this->nombres('tipos-muestra.index', 'tiposMuestra', 'sue'));
    }

    public function test_sin_busqueda_lista_todo_y_conserva_el_filtro_en_la_paginacion(): void
    {
        foreach (range(1, 20) as $i) {
            Metodo::create(['nombre' => sprintf('ELISA %02d', $i)]);
        }
        Metodo::create(['nombre' => 'PCR']);

        $admin = User::factory()->create(['es_admin' => true]);

        $this->actingAs($admin)
            ->get(route('metodos.index'))
            ->assertInertia(fn ($page) => $page->where('metodos.total', 21));

        $this->actingAs($admin)
            ->get(route('metodos.index', ['buscar' => 'elisa']))
            ->assertInertia(fn ($page) => $page
                ->where('metodos.total', 20)
                ->where('filtros.buscar', 'elisa')
                ->where('metodos.next_page_url', fn ($url) => str_contains($url, 'buscar=elisa')));
    }
}
