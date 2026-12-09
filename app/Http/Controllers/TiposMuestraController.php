<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\BuscaEnCatalogo;
use App\Http\Controllers\Concerns\EliminaSinAsociaciones;
use App\Http\Controllers\Concerns\ImprimeCatalogo;
use App\Models\TipoMuestra;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Catálogo general de tipos de muestra (los que se relacionan con los
 * análisis). Los tipos de muestra ligados a una prueba son históricos y no se
 * administran desde aquí.
 */
class TiposMuestraController extends Controller
{
    use BuscaEnCatalogo, EliminaSinAsociaciones, ImprimeCatalogo;

    public function index(Request $request): Response
    {
        $filtros = $this->filtros($request);
        $tiposMuestra = $this->listado($filtros)->paginate(15)->withQueryString();

        return Inertia::render('Catalogos/TiposMuestra/Index', [
            'tiposMuestra' => $this->conBloqueos($tiposMuestra),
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
            'tipos-muestra',
            'Tipos de muestra',
            $this->listado($filtros),
            [
                'Nombre' => fn (TipoMuestra $r) => $r->nombre,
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
        return $this->aplicarBusqueda(TipoMuestra::general(), $filtros['buscar'] ?? null, ['nombre'])
            ->orderBy('nombre');
    }

    public function create(): Response
    {
        return Inertia::render('Catalogos/TiposMuestra/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        TipoMuestra::create($this->validado($request));

        return redirect()->route('tipos-muestra.index')->with('success', 'Tipo de muestra creado.');
    }

    public function show(TipoMuestra $tipoMuestra): Response
    {
        abort_unless($tipoMuestra->prueba_id === null, 404);

        return Inertia::render('Catalogos/TiposMuestra/Show', [
            'tipoMuestra' => $tipoMuestra->load(['servicios' => fn ($q) => $q->orderBy('clave')->select('servicios.id', 'servicios.clave', 'servicios.descripcion')]),
            ...$this->detalle($tipoMuestra),
        ]);
    }

    public function edit(TipoMuestra $tipoMuestra): Response
    {
        abort_unless($tipoMuestra->prueba_id === null, 404);

        return Inertia::render('Catalogos/TiposMuestra/Edit', [
            'tipoMuestra' => $tipoMuestra,
        ]);
    }

    public function update(Request $request, TipoMuestra $tipoMuestra): RedirectResponse
    {
        abort_unless($tipoMuestra->prueba_id === null, 404);

        $tipoMuestra->update($this->validado($request, $tipoMuestra));

        return redirect()->route('tipos-muestra.index')->with('success', 'Tipo de muestra actualizado.');
    }

    /**
     * Sólo se elimina si ningún registro importante lo usa (ver asociaciones() del modelo).
     */
    public function destroy(TipoMuestra $tipoMuestra): RedirectResponse
    {
        abort_unless($tipoMuestra->prueba_id === null, 404);

        return $this->eliminarSiEsPosible($tipoMuestra, "el tipo de muestra \"{$tipoMuestra->nombre}\"", 'tipos-muestra.index', 'Tipo de muestra eliminado.');
    }

    private function validado(Request $request, ?TipoMuestra $tipoMuestra = null): array
    {
        // Igual que en el alta rápida desde el análisis: se guarda en mayúsculas.
        $request->merge(['nombre' => mb_strtoupper(trim((string) $request->input('nombre')))]);

        return $request->validate([
            'nombre' => [
                'required', 'string', 'max:150',
                Rule::unique('tipo_muestras', 'nombre')->whereNull('prueba_id')->ignore($tipoMuestra),
            ],
        ]);
    }
}
