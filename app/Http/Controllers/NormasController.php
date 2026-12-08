<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\BuscaEnCatalogo;
use App\Http\Controllers\Concerns\EliminaSinAsociaciones;
use App\Models\Norma;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Catálogo de normas de los análisis. La descripción es la leyenda que se
 * imprime en el reporte de resultados; los nombres conservan su escritura
 * oficial (p. ej. "ema BRUCELLA OVIS"), por eso no se pasan a mayúsculas.
 */
class NormasController extends Controller
{
    use BuscaEnCatalogo, EliminaSinAsociaciones;

    public function index(Request $request): Response
    {
        $filtros = $request->only(['buscar']);
        $filtros['estado'] = in_array($request->input('estado'), ['activos', 'inactivos', 'todos'], true)
            ? $request->input('estado')
            : 'todos';

        $normas = $this->aplicarBusqueda(Norma::query(), $filtros['buscar'] ?? null, ['nombre', 'descripcion'])
            ->when($filtros['estado'] !== 'todos', fn ($query) => $query->where('activo', $filtros['estado'] === 'activos'))
            ->withCount('servicios')
            ->orderBy('nombre')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Catalogos/Normas/Index', [
            'normas' => $this->conBloqueos($normas),
            'filtros' => $filtros,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Catalogos/Normas/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        Norma::create($this->validado($request));

        return redirect()->route('normas.index')->with('success', 'Norma creada.');
    }

    public function show(Norma $norma): Response
    {
        return Inertia::render('Catalogos/Normas/Show', [
            'norma' => $norma->load(['servicios' => fn ($q) => $q->orderBy('clave')->select('servicios.id', 'servicios.clave', 'servicios.descripcion')]),
            ...$this->detalle($norma),
        ]);
    }

    public function edit(Norma $norma): Response
    {
        return Inertia::render('Catalogos/Normas/Edit', [
            'norma' => $norma->loadCount('servicios'),
        ]);
    }

    public function update(Request $request, Norma $norma): RedirectResponse
    {
        $norma->update($this->validado($request, $norma));

        return redirect()->route('normas.index')->with('success', 'Norma actualizada.');
    }

    /**
     * Una norma inactiva deja de ofrecerse en el formulario del análisis, pero
     * los análisis que ya la tienen asignada la conservan.
     */
    public function updateActivo(Request $request, Norma $norma): RedirectResponse
    {
        abort_unless($request->user()->puede('normas', 'editar'), 403, 'No tiene permiso para realizar esta acción.');

        $norma->update(['activo' => ! $norma->activo]);

        return back()->with('success', $norma->activo ? 'Norma activada.' : 'Norma desactivada.');
    }

    /**
     * Sólo se elimina si ningún registro importante lo usa (ver asociaciones() del modelo).
     */
    public function destroy(Norma $norma): RedirectResponse
    {
        return $this->eliminarSiEsPosible($norma, "la norma \"{$norma->nombre}\"", 'normas.index', 'Norma eliminada.');
    }

    private function validado(Request $request, ?Norma $norma = null): array
    {
        $request->merge(['nombre' => trim((string) $request->input('nombre'))]);

        return $request->validate([
            'nombre' => ['required', 'string', 'max:150', Rule::unique('normas', 'nombre')->ignore($norma)],
            'descripcion' => ['nullable', 'string', 'max:2000'],
            'activo' => ['boolean'],
        ]);
    }
}
