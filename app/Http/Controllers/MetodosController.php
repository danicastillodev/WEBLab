<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\BuscaEnCatalogo;
use App\Http\Controllers\Concerns\EliminaSinAsociaciones;
use App\Http\Controllers\Concerns\ImprimeCatalogo;
use App\Models\Metodo;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MetodosController extends Controller
{
    use BuscaEnCatalogo, EliminaSinAsociaciones, ImprimeCatalogo;

    public function index(Request $request): Response
    {
        $filtros = $this->filtros($request);
        $metodos = $this->listado($filtros)->paginate(15)->withQueryString();

        return Inertia::render('Catalogos/Metodos/Index', [
            'metodos' => $this->conBloqueos($metodos),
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
            'metodos',
            'Métodos',
            $this->listado($filtros),
            [
                'Nombre' => fn (Metodo $r) => $r->nombre,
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
        return $this->aplicarBusqueda(Metodo::query(), $filtros['buscar'] ?? null, ['nombre'])
            ->orderBy('nombre');
    }

    public function create(): Response
    {
        return Inertia::render('Catalogos/Metodos/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:100', 'unique:metodos'],
        ]);

        Metodo::create($validated);

        return redirect()->route('metodos.index')->with('success', 'Método creado.');
    }

    public function show(Metodo $metodo): Response
    {
        return Inertia::render('Catalogos/Metodos/Show', [
            'metodo' => $metodo->load(['servicios' => fn ($q) => $q->orderBy('clave')->select('id', 'clave', 'descripcion', 'metodo_id')]),
            ...$this->detalle($metodo),
        ]);
    }

    public function edit(Metodo $metodo): Response
    {
        return Inertia::render('Catalogos/Metodos/Edit', [
            'metodo' => $metodo,
        ]);
    }

    public function update(Request $request, Metodo $metodo): RedirectResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:100', 'unique:metodos,nombre,'.$metodo->id],
        ]);

        $metodo->update($validated);

        return redirect()->route('metodos.index')->with('success', 'Método actualizado.');
    }

    /**
     * Sólo se elimina si ningún registro importante lo usa (ver asociaciones() del modelo).
     */
    public function destroy(Metodo $metodo): RedirectResponse
    {
        return $this->eliminarSiEsPosible($metodo, "el método \"{$metodo->nombre}\"", 'metodos.index', 'Método eliminado.');
    }
}
