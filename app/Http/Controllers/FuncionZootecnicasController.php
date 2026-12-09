<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\EliminaSinAsociaciones;
use App\Http\Controllers\Concerns\ImprimeCatalogo;
use App\Models\Especie;
use App\Models\FuncionZootecnica;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class FuncionZootecnicasController extends Controller
{
    use EliminaSinAsociaciones, ImprimeCatalogo;

    public function index(Request $request): Response
    {
        $filtros = $this->filtros($request);

        return Inertia::render('Catalogos/FuncionZootecnicas/Index', [
            'funciones' => $this->conBloqueos($this->listado($filtros)->paginate(15)->withQueryString()),
            'buscar' => $filtros['buscar'],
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
            'funcion-zootecnicas',
            'Funciones zootécnicas',
            $this->listado($filtros),
            [
                'Nombre' => fn (FuncionZootecnica $r) => $r->nombre,
                'Especies' => fn (FuncionZootecnica $r) => $r->especies->pluck('nombre')->implode(', '),
            ],
            [
                'Búsqueda' => $filtros['buscar'] ?? null,
            ],
        );
    }

    private function filtros(Request $request): array
    {
        return ['buscar' => trim((string) $request->query('buscar', ''))];
    }

    /**
     * Consulta que comparten el listado y su hoja de impresión.
     */
    private function listado(array $filtros): Builder
    {
        return FuncionZootecnica::with(['especies' => fn ($q) => $q->orderBy('nombre')->select('especies.id', 'especies.nombre')])
            ->when($filtros['buscar'] !== '', fn ($q) => $q->where('nombre', 'like', "%{$filtros['buscar']}%"))
            ->orderBy('nombre');
    }

    public function create(): Response
    {
        return Inertia::render('Catalogos/FuncionZootecnicas/Create', [
            'especies' => $this->especies(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validar($request);

        DB::transaction(function () use ($validated) {
            $funcion = FuncionZootecnica::create(['nombre' => $validated['nombre']]);
            $funcion->especies()->sync($validated['especie_ids'] ?? []);
        });

        return redirect()->route('funcion-zootecnicas.index')->with('success', 'Función zootécnica creada.');
    }

    public function show(FuncionZootecnica $funcionZootecnica): Response
    {
        return Inertia::render('Catalogos/FuncionZootecnicas/Show', [
            'funcion' => $funcionZootecnica->load(['especies' => fn ($q) => $q->orderBy('nombre')->select('especies.id', 'especies.nombre')]),
            ...$this->detalle($funcionZootecnica),
        ]);
    }

    public function edit(FuncionZootecnica $funcionZootecnica): Response
    {
        return Inertia::render('Catalogos/FuncionZootecnicas/Edit', [
            'funcion' => $funcionZootecnica,
            'especie_ids' => $funcionZootecnica->especies()->pluck('especies.id'),
            'especies' => $this->especies(),
        ]);
    }

    public function update(Request $request, FuncionZootecnica $funcionZootecnica): RedirectResponse
    {
        $validated = $this->validar($request, $funcionZootecnica);

        DB::transaction(function () use ($funcionZootecnica, $validated) {
            $funcionZootecnica->update(['nombre' => $validated['nombre']]);
            $funcionZootecnica->especies()->sync($validated['especie_ids'] ?? []);
        });

        return redirect()->route('funcion-zootecnicas.index')->with('success', 'Función zootécnica actualizada.');
    }

    /**
     * Sólo se elimina si ningún registro importante lo usa (ver asociaciones() del modelo).
     */
    public function destroy(FuncionZootecnica $funcionZootecnica): RedirectResponse
    {
        return $this->eliminarSiEsPosible($funcionZootecnica, "la función \"{$funcionZootecnica->nombre}\"", 'funcion-zootecnicas.index', 'Función zootécnica eliminada.');
    }

    /**
     * @return array{nombre: string, especie_ids?: list<int>}
     */
    private function validar(Request $request, ?FuncionZootecnica $funcion = null): array
    {
        return $request->validate([
            'nombre' => ['required', 'string', 'max:150', Rule::unique('funcion_zootecnicas')->ignore($funcion?->id)],
            'especie_ids' => ['nullable', 'array'],
            'especie_ids.*' => ['integer', 'distinct', 'exists:especies,id'],
        ]);
    }

    private function especies()
    {
        return Especie::orderBy('nombre')->get(['id', 'nombre']);
    }
}
