<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\BuscaEnCatalogo;
use App\Http\Controllers\Concerns\EliminaSinAsociaciones;
use App\Models\Especie;
use App\Models\FuncionZootecnica;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class EspeciesController extends Controller
{
    use BuscaEnCatalogo, EliminaSinAsociaciones;

    public function index(Request $request): Response
    {
        $filtros = $request->only(['buscar']);

        $especies = $this->aplicarBusqueda(Especie::withCount('funcionesZootecnicas'), $filtros['buscar'] ?? null, ['nombre'])
            ->orderBy('nombre')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Catalogos/Especies/Index', [
            'especies' => $this->conBloqueos($especies),
            'filtros' => $filtros,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Catalogos/Especies/Create', [
            'funciones' => $this->funciones(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validar($request);

        DB::transaction(function () use ($validated) {
            $especie = Especie::create(['nombre' => $validated['nombre']]);
            $especie->funcionesZootecnicas()->sync($validated['funcion_ids'] ?? []);
        });

        return redirect()->route('especies.index')->with('success', 'Especie creada.');
    }

    public function show(Especie $especie): Response
    {
        return Inertia::render('Catalogos/Especies/Show', [
            'especie' => $especie->load([
                'razas' => fn ($q) => $q->orderBy('nombre')->select('id', 'nombre', 'especie_id'),
                'funcionesZootecnicas' => fn ($q) => $q->orderBy('nombre')->select('funcion_zootecnicas.id', 'funcion_zootecnicas.nombre'),
            ]),
            ...$this->detalle($especie),
        ]);
    }

    public function edit(Especie $especie): Response
    {
        return Inertia::render('Catalogos/Especies/Edit', [
            'especie' => $especie,
            'funcion_ids' => $especie->funcionesZootecnicas()->pluck('funcion_zootecnicas.id'),
            'funciones' => $this->funciones(),
        ]);
    }

    public function update(Request $request, Especie $especie): RedirectResponse
    {
        $validated = $this->validar($request, $especie);

        DB::transaction(function () use ($especie, $validated) {
            $especie->update(['nombre' => $validated['nombre']]);
            $especie->funcionesZootecnicas()->sync($validated['funcion_ids'] ?? []);
        });

        return redirect()->route('especies.index')->with('success', 'Especie actualizada.');
    }

    /**
     * Sólo se elimina si ningún registro importante lo usa (ver asociaciones() del modelo).
     */
    public function destroy(Especie $especie): RedirectResponse
    {
        return $this->eliminarSiEsPosible($especie, "la especie \"{$especie->nombre}\"", 'especies.index', 'Especie eliminada.');
    }

    /**
     * @return array{nombre: string, funcion_ids?: list<int>}
     */
    private function validar(Request $request, ?Especie $especie = null): array
    {
        return $request->validate([
            'nombre' => ['required', 'string', 'max:100', 'unique:especies,nombre'.($especie ? ','.$especie->id : '')],
            'funcion_ids' => ['nullable', 'array'],
            'funcion_ids.*' => ['integer', 'distinct', 'exists:funcion_zootecnicas,id'],
        ]);
    }

    private function funciones()
    {
        return FuncionZootecnica::orderBy('nombre')->get(['id', 'nombre']);
    }
}
