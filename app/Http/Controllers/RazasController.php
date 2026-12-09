<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\BuscaEnCatalogo;
use App\Http\Controllers\Concerns\EliminaSinAsociaciones;
use App\Http\Controllers\Concerns\ImprimeCatalogo;
use App\Models\Especie;
use App\Models\Raza;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class RazasController extends Controller
{
    use BuscaEnCatalogo, EliminaSinAsociaciones, ImprimeCatalogo;

    public function index(Request $request): Response
    {
        $filtros = $this->filtros($request);
        $razas = $this->listado($filtros)->paginate(15)->withQueryString();

        return Inertia::render('Catalogos/Razas/Index', [
            'razas' => $this->conBloqueos($razas),
            'filtros' => $filtros,
        ]);
    }

    /**
     * La lista entera, sin paginar, con los filtros que tenga el listado.
     */
    public function imprimir(Request $request): Response
    {
        $filtros = $this->filtros($request);

        return $this->hojaDeCatalogo(
            $request,
            'razas',
            'Razas',
            $this->listado($filtros),
            [
                'Nombre' => fn (Raza $r) => $r->nombre,
                'Especie' => fn (Raza $r) => $r->especie?->nombre,
            ],
            [
                'Búsqueda' => $filtros['buscar'] ?? null,
            ],
        );
    }

    private function filtros(Request $request): array
    {
        return $request->only(['buscar']);
    }

    /**
     * Consulta que comparten el listado y su hoja de impresión.
     */
    private function listado(array $filtros): Builder
    {
        return $this->aplicarBusqueda(Raza::with('especie'), $filtros['buscar'] ?? null, ['nombre', 'especie.nombre'])
            ->orderBy('nombre');
    }

    public function create(): Response
    {
        return Inertia::render('Catalogos/Razas/Create', [
            'especies' => Especie::orderBy('nombre')->get(['id', 'nombre']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            // Único dentro de la especie: la misma raza puede existir en varias.
            'nombre' => ['required', 'string', 'max:100', Rule::unique('razas')->where('especie_id', $request->input('especie_id'))],
            'especie_id' => ['nullable', 'integer', 'exists:especies,id'],
        ]);

        Raza::create($validated);

        return redirect()->route('razas.index')->with('success', 'Raza creada.');
    }

    public function show(Raza $raza): Response
    {
        return Inertia::render('Catalogos/Razas/Show', [
            'raza' => $raza->load('especie:id,nombre'),
            ...$this->detalle($raza),
        ]);
    }

    public function edit(Raza $raza): Response
    {
        return Inertia::render('Catalogos/Razas/Edit', [
            'raza' => $raza,
            'especies' => Especie::orderBy('nombre')->get(['id', 'nombre']),
        ]);
    }

    public function update(Request $request, Raza $raza): RedirectResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:100', Rule::unique('razas')->where('especie_id', $request->input('especie_id'))->ignore($raza->id)],
            'especie_id' => ['nullable', 'integer', 'exists:especies,id'],
        ]);

        $raza->update($validated);

        return redirect()->route('razas.index')->with('success', 'Raza actualizada.');
    }

    /**
     * Sólo se elimina si ningún registro importante lo usa (ver asociaciones() del modelo).
     */
    public function destroy(Raza $raza): RedirectResponse
    {
        return $this->eliminarSiEsPosible($raza, "la raza \"{$raza->nombre}\"", 'razas.index', 'Raza eliminada.');
    }
}
