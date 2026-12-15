<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use App\Support\AccesosRapidos;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Permite a cualquier usuario autenticado cambiar su propio nombre, correo y
 * contraseña, y elegir los accesos rápidos de su página de inicio, desde el
 * menú Seguridad. No depende de permisos: cada quien sólo puede modificar su
 * propia cuenta.
 */
class DatosPersonalesController extends Controller
{
    public function edit(Request $request): Response
    {
        return Inertia::render('Seguridad/DatosPersonales/Edit', [
            'accesosRapidos' => AccesosRapidos::elegidos($request->user()),
            'accesosRapidosPorDefecto' => AccesosRapidos::POR_DEFECTO,
        ]);
    }

    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $request->user()->fill($request->validated())->save();

        return redirect()->route('datos-personales.edit')
            ->with('success', 'Datos personales actualizados.');
    }

    public function updatePassword(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', Password::defaults(), 'confirmed'],
        ], [], [
            'current_password' => 'contraseña actual',
            'password' => 'nueva contraseña',
        ]);

        $request->user()->update([
            'password' => Hash::make($validated['password']),
        ]);

        return redirect()->route('datos-personales.edit')
            ->with('success', 'Contraseña actualizada.');
    }

    /**
     * Guarda los accesos rápidos del inicio (en su orden); con 'restablecer'
     * vuelve a los de por defecto. Una lista vacía deja el inicio sin accesos.
     */
    public function updateAccesosRapidos(Request $request): RedirectResponse
    {
        $validados = $request->validate([
            'restablecer' => ['sometimes', 'boolean'],
            'accesos' => ['exclude_if:restablecer,true', 'present', 'array', 'max:'.AccesosRapidos::MAXIMO],
            'accesos.*' => ['string', 'distinct', Rule::in(AccesosRapidos::CLAVES)],
        ]);

        AccesosRapidos::guardar(
            $request->user(),
            $request->boolean('restablecer') ? null : $validados['accesos'],
        );

        return redirect()->route('datos-personales.edit')
            ->with('success', 'Accesos rápidos actualizados.');
    }
}
