<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\BuscaEnCatalogo;
use App\Http\Controllers\Concerns\EliminaSinAsociaciones;
use App\Http\Controllers\Concerns\ImprimeCatalogo;
use App\Models\Especie;
use App\Models\Producto;
use App\Models\Prueba;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PruebasController extends Controller
{
    use BuscaEnCatalogo, EliminaSinAsociaciones, ImprimeCatalogo;

    public function index(Request $request): Response
    {
        $filtros = $this->filtros($request);
        $pruebas = $this->listado($filtros)->paginate(15)->withQueryString();

        return Inertia::render('Catalogos/Pruebas/Index', [
            'pruebas' => $this->conBloqueos($pruebas),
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
            'pruebas',
            'Pruebas',
            $this->listado($filtros),
            [
                'Nombre' => fn (Prueba $r) => $r->nombre,
                'Especie' => fn (Prueba $r) => $r->especie?->nombre,
                'Producto asociado' => fn (Prueba $r) => $r->producto?->nombre,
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
        return $this->aplicarBusqueda(Prueba::with(['especie', 'producto']), $filtros['buscar'] ?? null, ['nombre', 'especie.nombre', 'producto.nombre'])
            ->orderBy('nombre');
    }

    public function create(): Response
    {
        return Inertia::render('Catalogos/Pruebas/Create', [
            'especies' => Especie::orderBy('nombre')->get(['id', 'nombre']),
            'productos' => Producto::where('activo', true)->orderBy('nombre')->get(['id', 'nombre', 'precio_unitario']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:255'],
            'especie_id' => ['nullable', 'integer', 'exists:especies,id'],
            'producto_id' => ['nullable', 'integer', 'exists:productos,id'],
        ]);

        Prueba::create($validated);

        return redirect()->route('pruebas.index')->with('success', 'Prueba creada.');
    }

    public function show(Prueba $prueba): Response
    {
        return Inertia::render('Catalogos/Pruebas/Show', [
            'prueba' => $prueba->load(['especie:id,nombre', 'producto:id,nombre', 'tiposMuestra' => fn ($q) => $q->orderBy('nombre')]),
            ...$this->detalle($prueba),
        ]);
    }

    public function edit(Prueba $prueba): Response
    {
        return Inertia::render('Catalogos/Pruebas/Edit', [
            'prueba' => $prueba,
            'especies' => Especie::orderBy('nombre')->get(['id', 'nombre']),
            'productos' => Producto::where('activo', true)->orderBy('nombre')->get(['id', 'nombre', 'precio_unitario']),
        ]);
    }

    public function update(Request $request, Prueba $prueba): RedirectResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:255'],
            'especie_id' => ['nullable', 'integer', 'exists:especies,id'],
            'producto_id' => ['nullable', 'integer', 'exists:productos,id'],
        ]);

        $prueba->update($validated);

        return redirect()->route('pruebas.index')->with('success', 'Prueba actualizada.');
    }

    /**
     * Sólo se elimina si ningún registro importante lo usa (ver asociaciones() del modelo).
     */
    public function destroy(Prueba $prueba): RedirectResponse
    {
        return $this->eliminarSiEsPosible($prueba, "la prueba \"{$prueba->nombre}\"", 'pruebas.index', 'Prueba eliminada.');
    }
}
