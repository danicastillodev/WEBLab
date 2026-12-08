<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\BuscaEnCatalogo;
use App\Http\Controllers\Concerns\EliminaSinAsociaciones;
use App\Models\Estado;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EstadosController extends Controller
{
    use BuscaEnCatalogo, EliminaSinAsociaciones;

    public function index(Request $request): Response
    {
        $filtros = $request->only(['buscar']);

        $estados = $this->aplicarBusqueda(Estado::query(), $filtros['buscar'] ?? null, ['nombre', 'clave'])
            ->orderBy('nombre')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Catalogos/Estados/Index', [
            'estados' => $this->conBloqueos($estados),
            'filtros' => $filtros,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Catalogos/Estados/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:100', 'unique:estados'],
            'clave' => ['required', 'string', 'max:10', 'unique:estados'],
        ]);

        Estado::create($validated);

        return redirect()->route('estados.index')->with('success', 'Estado creado.');
    }

    public function show(Estado $estado): Response
    {
        return Inertia::render('Catalogos/Estados/Show', [
            'estado' => $estado,
            ...$this->detalle($estado),
        ]);
    }

    public function edit(Estado $estado): Response
    {
        return Inertia::render('Catalogos/Estados/Edit', [
            'estado' => $estado,
        ]);
    }

    public function update(Request $request, Estado $estado): RedirectResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:100', 'unique:estados,nombre,'.$estado->id],
            'clave' => ['required', 'string', 'max:10', 'unique:estados,clave,'.$estado->id],
        ]);

        $estado->update($validated);

        return redirect()->route('estados.index')->with('success', 'Estado actualizado.');
    }

    /**
     * Sólo se elimina si ningún registro importante lo usa (ver asociaciones() del modelo).
     */
    public function destroy(Estado $estado): RedirectResponse
    {
        return $this->eliminarSiEsPosible($estado, "el estado \"{$estado->nombre}\"", 'estados.index', 'Estado eliminado.');
    }
}
