<?php

namespace App\Http\Controllers\Concerns;

use App\Models\DatosGeneral;
use Closure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Hoja para imprimir la lista entera de un catálogo, sin paginar. Todos los
 * catálogos comparten la página 'Catalogos/Imprimir'; cada controlador sólo
 * dice qué consulta, qué columnas y qué filtros lleva su hoja.
 */
trait ImprimeCatalogo
{
    /**
     * @param  array<string, Closure>  $columnas  encabezado => función que da el texto de la celda
     * @param  array<string, ?string>  $filtros  etiqueta => valor aplicado; los vacíos no se imprimen
     */
    protected function hojaDeCatalogo(
        Request $request,
        string $modulo,
        string $titulo,
        Builder $consulta,
        array $columnas,
        array $filtros = [],
        bool $horizontal = false,
    ): Response {
        return Inertia::render('Catalogos/Imprimir', [
            'titulo' => $titulo,
            'columnas' => array_keys($columnas),
            'filas' => $consulta->get()
                ->map(fn ($registro) => array_map(fn (Closure $celda) => $celda($registro), array_values($columnas)))
                ->all(),
            'filtros' => collect($filtros)
                ->filter(fn ($valor) => filled($valor))
                ->map(fn ($valor, $etiqueta) => "{$etiqueta}: {$valor}")
                ->values()
                ->all(),
            'horizontal' => $horizontal,
            // Regresa al listado con los mismos filtros.
            'volver' => route("{$modulo}.index", $request->query()),
            'datosGenerales' => DatosGeneral::with(['municipio:id,nombre', 'estado:id,nombre'])->first(),
            'fechaImpresion' => now()->format('d/m/Y H:i'),
        ]);
    }
}
