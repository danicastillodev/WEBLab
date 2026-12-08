<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\BuscaEnCatalogo;
use App\Http\Controllers\Concerns\EliminaSinAsociaciones;
use App\Models\Estado;
use App\Models\Municipio;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class MunicipiosController extends Controller
{
    use BuscaEnCatalogo, EliminaSinAsociaciones;

    public function index(Request $request): Response
    {
        $filtros = $request->only(['buscar']);

        $municipios = $this->aplicarBusqueda(Municipio::with('estado'), $filtros['buscar'] ?? null, ['nombre', 'estado.nombre'])
            ->orderBy('nombre')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Catalogos/Municipios/Index', [
            'municipios' => $this->conBloqueos($municipios),
            'filtros' => $filtros,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Catalogos/Municipios/Create', [
            'estados' => Estado::orderBy('nombre')->get(['id', 'nombre']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:150'],
            'estado_id' => ['required', 'integer', 'exists:estados,id'],
        ]);

        $request->validate([
            'nombre' => [
                Rule::unique('municipios')->where('estado_id', $validated['estado_id']),
            ],
        ], ['nombre.unique' => 'Ya existe ese municipio en el estado seleccionado.']);

        Municipio::create($validated);

        return redirect()->route('municipios.index')->with('success', 'Municipio creado.');
    }

    public function show(Municipio $municipio): Response
    {
        return Inertia::render('Catalogos/Municipios/Show', [
            'municipio' => $municipio->load('estado:id,nombre'),
            ...$this->detalle($municipio),
        ]);
    }

    public function edit(Municipio $municipio): Response
    {
        return Inertia::render('Catalogos/Municipios/Edit', [
            'municipio' => $municipio->load('estado'),
            'estados' => Estado::orderBy('nombre')->get(['id', 'nombre']),
        ]);
    }

    public function update(Request $request, Municipio $municipio): RedirectResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:150'],
            'estado_id' => ['required', 'integer', 'exists:estados,id'],
        ]);

        $request->validate([
            'nombre' => [
                Rule::unique('municipios')->where('estado_id', $validated['estado_id'])->ignore($municipio->id),
            ],
        ], ['nombre.unique' => 'Ya existe ese municipio en el estado seleccionado.']);

        $municipio->update($validated);

        return redirect()->route('municipios.index')->with('success', 'Municipio actualizado.');
    }

    /**
     * Sólo se elimina si ningún registro importante lo usa (ver asociaciones() del modelo).
     */
    public function destroy(Municipio $municipio): RedirectResponse
    {
        return $this->eliminarSiEsPosible($municipio, "el municipio \"{$municipio->nombre}\"", 'municipios.index', 'Municipio eliminado.');
    }
}
