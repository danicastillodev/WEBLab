<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\AccesosRapidos;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class DatosPersonalesTest extends TestCase
{
    use RefreshDatabase;

    public function test_cualquier_usuario_ve_la_pagina_sin_permisos(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('datos-personales.edit'))
            ->assertOk();
    }

    public function test_actualiza_nombre_y_correo(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->put(route('datos-personales.update'), [
                'name' => 'Nuevo Nombre',
                'email' => 'nuevo@example.com',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('datos-personales.edit'));

        $user->refresh();
        $this->assertSame('Nuevo Nombre', $user->name);
        $this->assertSame('nuevo@example.com', $user->email);
    }

    public function test_rechaza_correo_de_otro_usuario(): void
    {
        $otro = User::factory()->create();
        $user = User::factory()->create();

        $this->actingAs($user)
            ->put(route('datos-personales.update'), [
                'name' => $user->name,
                'email' => $otro->email,
            ])
            ->assertSessionHasErrors('email');
    }

    public function test_cambia_la_contrasena(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->put(route('datos-personales.update-password'), [
                'current_password' => 'password',
                'password' => 'nueva-contrasena',
                'password_confirmation' => 'nueva-contrasena',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('datos-personales.edit'));

        $this->assertTrue(Hash::check('nueva-contrasena', $user->refresh()->password));
    }

    public function test_exige_la_contrasena_actual_correcta(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->put(route('datos-personales.update-password'), [
                'current_password' => 'incorrecta',
                'password' => 'nueva-contrasena',
                'password_confirmation' => 'nueva-contrasena',
            ])
            ->assertSessionHasErrors('current_password');

        $this->assertTrue(Hash::check('password', $user->refresh()->password));
    }

    public function test_sin_preferencia_el_inicio_usa_los_accesos_por_defecto(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertInertia(fn ($page) => $page
                ->component('Dashboard')
                ->where('accesosRapidos', AccesosRapidos::POR_DEFECTO));
    }

    public function test_guarda_los_accesos_rapidos_en_su_orden(): void
    {
        $user = User::factory()->create(['preferencias' => ['historias_clinicas' => ['columnas' => ['numero_caso']]]]);

        $this->actingAs($user)
            ->put(route('datos-personales.update-accesos-rapidos'), [
                'accesos' => ['propietarios', 'nueva-historia'],
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('datos-personales.edit'));

        $user->refresh();
        $this->assertSame(['propietarios', 'nueva-historia'], AccesosRapidos::elegidos($user));
        // No toca las demás preferencias del usuario.
        $this->assertSame(['numero_caso'], $user->preferencias['historias_clinicas']['columnas']);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertInertia(fn ($page) => $page->where('accesosRapidos', ['propietarios', 'nueva-historia']));
    }

    public function test_permite_dejar_el_inicio_sin_accesos(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->put(route('datos-personales.update-accesos-rapidos'), ['accesos' => []])
            ->assertSessionHasNoErrors();

        $this->assertSame([], AccesosRapidos::elegidos($user->refresh()));
    }

    public function test_restablecer_vuelve_a_los_accesos_por_defecto(): void
    {
        $user = User::factory()->create(['preferencias' => [AccesosRapidos::PREFERENCIA => ['roles']]]);

        $this->actingAs($user)
            ->put(route('datos-personales.update-accesos-rapidos'), ['restablecer' => true])
            ->assertSessionHasNoErrors();

        $user->refresh();
        $this->assertSame(AccesosRapidos::POR_DEFECTO, AccesosRapidos::elegidos($user));
        $this->assertNull($user->preferencias);
    }

    public function test_rechaza_accesos_desconocidos_repetidos_o_de_mas(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->put(route('datos-personales.update-accesos-rapidos'), ['accesos' => ['no-existe']])
            ->assertSessionHasErrors('accesos.0');

        $this->actingAs($user)
            ->put(route('datos-personales.update-accesos-rapidos'), ['accesos' => ['roles', 'roles']])
            ->assertSessionHasErrors('accesos.0');

        $this->actingAs($user)
            ->put(route('datos-personales.update-accesos-rapidos'), [
                'accesos' => array_slice(AccesosRapidos::CLAVES, 0, AccesosRapidos::MAXIMO + 1),
            ])
            ->assertSessionHasErrors('accesos');

        $this->assertNull($user->refresh()->preferencias);
    }

    public function test_descarta_al_leer_accesos_que_ya_no_existen(): void
    {
        $user = User::factory()->create(['preferencias' => [AccesosRapidos::PREFERENCIA => ['retirado', 'roles']]]);

        $this->assertSame(['roles'], AccesosRapidos::elegidos($user));
    }
}
