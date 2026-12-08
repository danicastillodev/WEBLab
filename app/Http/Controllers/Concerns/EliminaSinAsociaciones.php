<?php

namespace App\Http\Controllers\Concerns;

use Illuminate\Contracts\Pagination\Paginator;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Collection;

/**
 * Apoyo para los catálogos cuyos modelos usan TieneAsociaciones: marca en
 * los listados qué filas no se pueden eliminar, arma los datos de la pantalla
 * de detalle y sólo elimina cuando nada importante usa el registro.
 */
trait EliminaSinAsociaciones
{
    /**
     * Agrega 'bloqueos_eliminar' a cada fila del listado.
     */
    protected function conBloqueos(Paginator|Collection $registros): Paginator|Collection
    {
        $marcar = fn (Model $registro) => $registro->setAttribute('bloqueos_eliminar', $registro->bloqueosParaEliminar());

        if ($registros instanceof Collection) {
            return $registros->each($marcar);
        }

        $registros->getCollection()->each($marcar);

        return $registros;
    }

    /**
     * Props comunes de la pantalla "Ver".
     */
    protected function detalle(Model $registro): array
    {
        $asociaciones = $registro->conteoAsociaciones();

        return [
            'asociaciones' => $asociaciones,
            'bloqueos_eliminar' => $registro->bloqueosParaEliminar(),
        ];
    }

    protected function eliminarSiEsPosible(Model $registro, string $descripcion, string $rutaListado, string $mensaje): RedirectResponse
    {
        $bloqueos = $registro->bloqueosParaEliminar();

        if ($bloqueos !== []) {
            return back()->with('error', "No se puede eliminar {$descripcion}: tiene ".implode(', ', $bloqueos).' asociados.');
        }

        try {
            $registro->delete();
        } catch (QueryException) {
            // Alguna referencia que no se contempló en asociaciones().
            return back()->with('error', "No se puede eliminar {$descripcion}: otros registros lo usan.");
        }

        return redirect()->route($rutaListado)->with('success', $mensaje);
    }
}
