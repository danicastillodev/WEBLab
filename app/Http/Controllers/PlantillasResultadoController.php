<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\BuscaEnCatalogo;
use App\Models\PlantillaResultado;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PlantillasResultadoController extends Controller
{
    use BuscaEnCatalogo;

    public function index(Request $request): Response
    {
        $filtros = $request->only(['buscar']);

        $plantillas = $this->aplicarBusqueda(PlantillaResultado::query(), $filtros['buscar'] ?? null, ['nombre', 'muestra_singular', 'muestra_plural'])
            ->orderBy('nombre')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Catalogos/PlantillasResultado/Index', [
            'plantillas' => $plantillas,
            'filtros' => $filtros,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Catalogos/PlantillasResultado/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        PlantillaResultado::create($this->validar($request));

        return redirect()->route('plantillas-resultado.index')->with('success', 'Plantilla creada.');
    }

    public function edit(PlantillaResultado $plantillas_resultado): Response
    {
        return Inertia::render('Catalogos/PlantillasResultado/Edit', [
            'plantilla' => $plantillas_resultado,
        ]);
    }

    public function update(Request $request, PlantillaResultado $plantillas_resultado): RedirectResponse
    {
        $plantillas_resultado->update($this->validar($request, $plantillas_resultado));

        return redirect()->route('plantillas-resultado.index')->with('success', 'Plantilla actualizada.');
    }

    public function destroy(PlantillaResultado $plantillas_resultado): RedirectResponse
    {
        $plantillas_resultado->delete();

        return redirect()->route('plantillas-resultado.index')->with('success', 'Plantilla eliminada.');
    }

    /** @return array<string, mixed> */
    private function validar(Request $request, ?PlantillaResultado $plantilla = null): array
    {
        return $request->validate([
            'nombre' => ['required', 'string', 'max:100', Rule::unique('plantillas_resultado')->ignore($plantilla)],
            'muestra_singular' => ['required', 'string', 'max:100'],
            'muestra_plural' => ['required', 'string', 'max:100'],
            'texto' => ['required', 'string', 'max:500'],
            'repetir_muestra' => ['boolean'],
        ]);
    }
}
