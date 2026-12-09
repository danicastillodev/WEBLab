<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\EliminaSinAsociaciones;
use App\Http\Controllers\Concerns\ImprimeCatalogo;
use App\Http\Requests\ClienteRequest;
use App\Models\Cliente;
use App\Models\Estado;
use App\Models\Municipio;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Catálogo "Listado clientes" del menú Notas de pago: los mismos clientes
 * que se dan de alta desde el modal de la nota de pago.
 */
class ClientesController extends Controller
{
    use EliminaSinAsociaciones, ImprimeCatalogo;

    public function index(Request $request): Response
    {
        $filtros = $this->filtros($request);
        $clientes = $this->listado($filtros)->paginate(15)->withQueryString();

        return Inertia::render('Catalogos/Clientes/Index', [
            'clientes' => $this->conBloqueos($clientes),
            'estados' => Estado::orderBy('nombre')->get(['id', 'nombre']),
            'filtros' => $filtros,
            'puede' => collect(['crear', 'editar', 'eliminar'])
                ->mapWithKeys(fn ($accion) => [$accion => $request->user()->puede('clientes', $accion)]),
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
            'clientes',
            'Clientes',
            $this->listado($filtros),
            [
                'Nombre' => fn (Cliente $r) => $r->nombre,
                'RFC' => fn (Cliente $r) => $r->rfc,
                'Teléfono' => fn (Cliente $r) => $r->telefono,
                'Dirección' => fn (Cliente $r) => $this->domicilio($r),
                'Municipio / Estado' => fn (Cliente $r) => collect([$r->municipio?->nombre, $r->estado?->nombre])->filter()->implode(', '),
                'Notas' => fn (Cliente $r) => $r->notas_pago_count,
            ],
            [
                'Búsqueda' => $filtros['buscar'] ?? null,
                'Estado' => filled($filtros['estado_id'] ?? null) ? Estado::find($filtros['estado_id'])?->nombre : null,
            ],
            horizontal: true,
        );
    }

    private function filtros(Request $request): array
    {
        return $request->only(['buscar', 'estado_id']);
    }

    /**
     * Consulta que comparten el listado y su hoja de impresión.
     */
    private function listado(array $filtros): Builder
    {
        return Cliente::with(['estado:id,nombre', 'municipio:id,nombre'])
            ->withCount('notasPago')
            ->when($filtros['buscar'] ?? null, fn ($query, $buscar) => $query->where(
                fn ($q) => $q->where('nombre', 'like', "%{$buscar}%")->orWhere('rfc', 'like', "%{$buscar}%")
            ))
            ->when($filtros['estado_id'] ?? null, fn ($query, $estadoId) => $query->where('estado_id', $estadoId))
            ->orderBy('nombre');
    }

    private function domicilio(Cliente $cliente): string
    {
        return collect([
            trim("{$cliente->calle} {$cliente->numero_exterior}").($cliente->numero_interior ? " int. {$cliente->numero_interior}" : ''),
            $cliente->colonia,
            $cliente->codigo_postal ? "C.P. {$cliente->codigo_postal}" : null,
        ])->filter()->implode(', ');
    }

    public function create(): Response
    {
        return Inertia::render('Catalogos/Clientes/Create', $this->catalogos());
    }

    public function store(ClienteRequest $request): RedirectResponse
    {
        Cliente::create($request->validated());

        return redirect()->route('clientes.index')->with('success', 'Cliente creado.');
    }

    public function show(Cliente $cliente): Response
    {
        return Inertia::render('Catalogos/Clientes/Show', [
            'cliente' => $cliente->load(['estado:id,nombre', 'municipio:id,nombre']),
            ...$this->detalle($cliente),
        ]);
    }

    public function edit(Cliente $cliente): Response
    {
        return Inertia::render('Catalogos/Clientes/Edit', ['cliente' => $cliente] + $this->catalogos());
    }

    public function update(ClienteRequest $request, Cliente $cliente): RedirectResponse
    {
        $cliente->update($request->validated());

        return redirect()->route('clientes.index')->with('success', 'Cliente actualizado.');
    }

    /**
     * Sólo se elimina si ningún registro importante lo usa (ver asociaciones() del modelo).
     */
    public function destroy(Cliente $cliente): RedirectResponse
    {
        return $this->eliminarSiEsPosible($cliente, "a \"{$cliente->nombre}\"", 'clientes.index', 'Cliente eliminado.');
    }

    /**
     * @return array<string, mixed>
     */
    private function catalogos(): array
    {
        return [
            'estados' => Estado::orderBy('nombre')->get(['id', 'nombre']),
            'municipios' => Municipio::orderBy('nombre')->get(['id', 'nombre', 'estado_id']),
        ];
    }
}
