<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\EliminaSinAsociaciones;
use App\Http\Controllers\Concerns\ImprimeCatalogo;
use App\Models\Producto;
use App\Models\Servicio;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProductosController extends Controller
{
    use EliminaSinAsociaciones, ImprimeCatalogo;

    public function index(Request $request): Response
    {
        $filtros = $this->filtros($request);
        $productos = $this->listado($filtros)->paginate(15)->withQueryString();

        return Inertia::render('Catalogos/Productos/Index', [
            'productos' => $this->conBloqueos($productos),
            'servicios' => Servicio::orderBy('descripcion')->get(['id', 'clave', 'descripcion']),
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
            'productos',
            'Productos',
            $this->listado($filtros),
            [
                'Nombre' => fn (Producto $r) => $r->nombre,
                'Análisis relacionado' => fn (Producto $r) => $r->servicio?->descripcion,
                'Precio unit.' => fn (Producto $r) => '$'.number_format((float) $r->precio_unitario, 2).(['muestra' => ' por muestra', 'grupo' => ' por grupo', 'analisis' => ' por análisis'][$r->unidad_precio] ?? ''),
                'Status' => fn (Producto $r) => $r->activo ? 'Activo' : 'Inactivo',
            ],
            [
                'Búsqueda' => $filtros['buscar'] ?? null,
                'Análisis' => filled($filtros['servicio_id'] ?? null) ? Servicio::find($filtros['servicio_id'])?->descripcion : null,
                'Status' => ['0' => 'Inactivos', '1' => 'Activos'][$filtros['activo'] ?? ''] ?? null,
            ],
        );
    }

    private function filtros(Request $request): array
    {
        return $request->only(['buscar', 'servicio_id', 'activo']);
    }

    /**
     * Consulta que comparten el listado y su hoja de impresión.
     */
    private function listado(array $filtros): Builder
    {
        return Producto::with('servicio')
            ->when($filtros['buscar'] ?? null, fn ($query, $buscar) => $query->where('nombre', 'like', "%{$buscar}%"))
            ->when($filtros['servicio_id'] ?? null, fn ($query, $servicioId) => $query->where('servicio_id', $servicioId))
            ->when(in_array($filtros['activo'] ?? null, ['0', '1'], true), fn ($query) => $query->where('activo', $filtros['activo'] === '1'))
            ->orderBy('nombre');
    }

    public function create(): Response
    {
        return Inertia::render('Catalogos/Productos/Create', [
            'servicios' => Servicio::orderBy('descripcion')->get(['id', 'clave', 'descripcion']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Producto::create($this->validado($request));

        return redirect()->route('productos.index')->with('success', 'Producto creado.');
    }

    public function show(Producto $producto): Response
    {
        return Inertia::render('Catalogos/Productos/Show', [
            'producto' => $producto->load('servicio:id,clave,descripcion'),
            ...$this->detalle($producto),
        ]);
    }

    public function edit(Producto $producto): Response
    {
        return Inertia::render('Catalogos/Productos/Edit', [
            'producto' => $producto,
            'servicios' => Servicio::orderBy('descripcion')->get(['id', 'clave', 'descripcion']),
        ]);
    }

    public function update(Request $request, Producto $producto): RedirectResponse
    {
        $producto->update($this->validado($request));

        return redirect()->route('productos.index')->with('success', 'Producto actualizado.');
    }

    /**
     * Sólo se elimina si ningún registro importante lo usa (ver asociaciones() del modelo).
     */
    public function destroy(Producto $producto): RedirectResponse
    {
        return $this->eliminarSiEsPosible($producto, "el producto \"{$producto->nombre}\"", 'productos.index', 'Producto eliminado.');
    }

    private function validado(Request $request): array
    {
        return $request->validate([
            'nombre' => ['required', 'string', 'max:255'],
            'servicio_id' => ['nullable', 'integer', 'exists:servicios,id'],
            'precio_unitario' => ['required', 'numeric', 'min:0'],
            'unidad_precio' => ['required', Rule::in(Producto::UNIDADES_PRECIO)],
            'activo' => ['boolean'],
        ]);
    }
}
