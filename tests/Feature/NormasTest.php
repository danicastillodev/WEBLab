<?php

namespace Tests\Feature;

use App\Models\Norma;
use App\Models\Servicio;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NormasTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['es_admin' => true]);
    }

    private function usuario(array $acciones): User
    {
        $user = User::factory()->create(['es_admin' => false]);
        $user->permissions()->create(['modulo' => 'normas'] + $acciones + [
            'ver' => false, 'crear' => false, 'editar' => false, 'eliminar' => false,
        ]);

        return $user->fresh();
    }

    public function test_el_listado_trae_las_normas_con_sus_analisis_asignados(): void
    {
        $norma = Norma::create(['nombre' => 'ema BACTER TB', 'descripcion' => 'Leyenda']);
        Servicio::create(['clave' => 'BTA24', 'descripcion' => 'BACTER. AGUAS'])->normas()->attach($norma);

        $this->actingAs($this->admin())
            ->get(route('normas.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Catalogos/Normas/Index')
                ->where('normas.data.0.nombre', 'ema BACTER TB')
                ->where('normas.data.0.servicios_count', 1)
                ->where('normas.data.0.activo', true));
    }

    public function test_filtra_por_status_y_busqueda(): void
    {
        Norma::create(['nombre' => 'ema A']);
        Norma::create(['nombre' => 'ema B', 'activo' => false]);
        Norma::create(['nombre' => 'NOM C', 'activo' => false]);

        $this->actingAs($this->admin())
            ->get(route('normas.index', ['estado' => 'inactivos', 'buscar' => 'ema']))
            ->assertInertia(fn ($page) => $page
                ->has('normas.data', 1)
                ->where('normas.data.0.nombre', 'ema B'));
    }

    public function test_crea_y_modifica_una_norma_conservando_su_escritura(): void
    {
        $this->actingAs($this->admin())
            ->post(route('normas.store'), ['nombre' => '  ema BRUCELLA OVIS ', 'descripcion' => 'Acreditado', 'activo' => true])
            ->assertRedirect(route('normas.index'));

        $norma = Norma::sole();
        $this->assertSame('ema BRUCELLA OVIS', $norma->nombre);
        $this->assertTrue($norma->activo);

        $this->patch(route('normas.update', $norma), ['nombre' => 'ema BRUCELLA OVIS', 'descripcion' => 'Nuevo texto', 'activo' => false])
            ->assertRedirect(route('normas.index'));

        $this->assertSame('Nuevo texto', $norma->fresh()->descripcion);
        $this->assertFalse($norma->fresh()->activo);
    }

    public function test_la_descripcion_conserva_cursivas_negritas_y_subrayado(): void
    {
        $this->actingAs($this->admin())->post(route('normas.store'), [
            'nombre' => 'NOM-041',
            // Así llega lo pegado desde Word: cursiva como estilo, párrafos y atributos.
            'descripcion' => '<p class="MsoNormal">Campaña contra <span style="font-style: italic">Brucella</span> spp.</p>'
                .'<p><b onclick="x()">Índice</b> <u>8</u> &amp; <em>anexo</em><script>alert(1)</script></p>',
            'activo' => true,
        ])->assertRedirect(route('normas.index'));

        $this->assertSame(
            'Campaña contra <i>Brucella</i> spp.<br><b>Índice</b> <u>8</u> &amp; <i>anexo</i>',
            Norma::sole()->descripcion,
        );
    }

    public function test_una_descripcion_sin_texto_se_guarda_vacia(): void
    {
        $this->actingAs($this->admin())
            ->post(route('normas.store'), ['nombre' => 'NOM-041', 'descripcion' => '<div><br></div>', 'activo' => true]);

        $this->assertNull(Norma::sole()->descripcion);
    }

    public function test_el_nombre_es_unico(): void
    {
        Norma::create(['nombre' => 'ema A']);

        $this->actingAs($this->admin())
            ->post(route('normas.store'), ['nombre' => 'ema A'])
            ->assertSessionHasErrors('nombre');
    }

    public function test_activa_y_desactiva_una_norma(): void
    {
        $norma = Norma::create(['nombre' => 'ema A']);

        $this->actingAs($this->admin())->patch(route('normas.update-activo', $norma))->assertRedirect();
        $this->assertFalse($norma->fresh()->activo);

        $this->patch(route('normas.update-activo', $norma))->assertRedirect();
        $this->assertTrue($norma->fresh()->activo);
    }

    public function test_desactivar_requiere_permiso_de_editar(): void
    {
        $norma = Norma::create(['nombre' => 'ema A']);

        $this->actingAs($this->usuario(['ver' => true]))
            ->patch(route('normas.update-activo', $norma))
            ->assertForbidden();

        $this->assertTrue($norma->fresh()->activo);
    }

    public function test_elimina_una_norma_sin_analisis_asignados(): void
    {
        $norma = Norma::create(['nombre' => 'ema A']);

        $this->actingAs($this->usuario(['ver' => true, 'eliminar' => true]))
            ->delete(route('normas.destroy', $norma))
            ->assertRedirect(route('normas.index'));

        $this->assertModelMissing($norma);
    }

    public function test_no_elimina_una_norma_asignada_a_un_analisis(): void
    {
        $norma = Norma::create(['nombre' => 'ema A']);
        Servicio::create(['clave' => 'BTA24', 'descripcion' => 'BACTER. AGUAS'])->normas()->attach($norma);

        $this->actingAs($this->admin())
            ->from(route('normas.index'))
            ->delete(route('normas.destroy', $norma))
            ->assertRedirect(route('normas.index'))
            ->assertSessionHas('error');

        $this->assertModelExists($norma);
    }

    public function test_eliminar_requiere_permiso(): void
    {
        $norma = Norma::create(['nombre' => 'ema A']);

        $this->actingAs($this->usuario(['ver' => true]))
            ->delete(route('normas.destroy', $norma))
            ->assertForbidden();
    }

    public function test_el_formulario_del_analisis_solo_ofrece_normas_activas(): void
    {
        Norma::create(['nombre' => 'ema Activa']);
        Norma::create(['nombre' => 'ema Inactiva', 'activo' => false]);

        $this->actingAs($this->admin())
            ->get(route('servicios.create'))
            ->assertInertia(fn ($page) => $page
                ->has('normas', 1)
                ->where('normas.0.nombre', 'ema Activa'));
    }

    public function test_al_editar_el_analisis_conserva_su_norma_inactiva(): void
    {
        $inactiva = Norma::create(['nombre' => 'ema Inactiva', 'activo' => false]);
        Norma::create(['nombre' => 'ema Otra inactiva', 'activo' => false]);
        $servicio = Servicio::create(['clave' => 'BTA24', 'descripcion' => 'BACTER. AGUAS']);
        $servicio->normas()->attach($inactiva);

        $this->actingAs($this->admin())
            ->get(route('servicios.edit', $servicio))
            ->assertInertia(fn ($page) => $page
                ->has('normas', 1)
                ->where('normas.0.id', $inactiva->id));

        $this->patch(route('servicios.update', $servicio), [
            'clave' => 'BTA24', 'descripcion' => 'BACTER. AGUAS', 'normas' => [$inactiva->id],
        ])->assertSessionHasNoErrors();

        $this->assertEquals([$inactiva->id], $servicio->fresh()->normas->pluck('id')->all());
    }

    public function test_no_se_asigna_una_norma_inactiva_a_un_analisis(): void
    {
        $inactiva = Norma::create(['nombre' => 'ema Inactiva', 'activo' => false]);

        $this->actingAs($this->admin())
            ->post(route('servicios.store'), [
                'clave' => 'BTA24', 'descripcion' => 'BACTER. AGUAS', 'normas' => [$inactiva->id],
            ])
            ->assertSessionHasErrors('normas.0');
    }
}
