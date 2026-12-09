<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\BuscaEnCatalogo;
use App\Http\Controllers\Concerns\EliminaSinAsociaciones;
use App\Http\Controllers\Concerns\ImprimeCatalogo;
use App\Models\Estado;
use App\Models\Municipio;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class MunicipiosController extends Controller
{
    use BuscaEnCatalogo, EliminaSinAsociaciones, ImprimeCatalogo;

    public function index(Request $request): Response
    {
        $filtros = $this->filtros($request);
        $municipios = $this->listado($filtros)->paginate(20)->withQueryString();

        return Inertia::render('Catalogos/Municipios/Index', [
            'municipios' => $this->conBloqueos($municipios),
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
            'municipios',
            'Municipios',
            $this->listado($filtros),
            [
                'Municipio' => fn (Municipio $r) => $r->nombre,
                'Estado' => fn (Municipio $r) => $r->estado?->nombre,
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
        return $this->aplicarBusqueda(Municipio::with('estado'), $filtros['buscar'] ?? null, ['nombre', 'estado.nombre'])
            ->orderBy('nombre');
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
