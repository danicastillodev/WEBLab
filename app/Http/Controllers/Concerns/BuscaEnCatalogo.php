<?php

namespace App\Http\Controllers\Concerns;

use Illuminate\Database\Eloquent\Builder;

/**
 * Búsqueda de texto libre para los listados de catálogos.
 *
 * El texto se parte en palabras y cada palabra debe aparecer en alguno de los
 * campos indicados, así "bovino holstein" encuentra la raza Holstein de la
 * especie Bovino. Un campo con punto ('especie.nombre') busca en la relación.
 */
trait BuscaEnCatalogo
{
    protected function aplicarBusqueda(Builder $query, ?string $texto, array $campos): Builder
    {
        $palabras = preg_split('/\s+/', trim($texto ?? ''), -1, PREG_SPLIT_NO_EMPTY);

        foreach ($palabras as $palabra) {
            $query->where(function (Builder $q) use ($campos, $palabra) {
                foreach ($campos as $campo) {
                    $punto = strrpos($campo, '.');

                    if ($punto === false) {
                        $q->orWhere($campo, 'like', "%{$palabra}%");

                        continue;
                    }

                    $relacion = substr($campo, 0, $punto);
                    $columna = substr($campo, $punto + 1);

                    $q->orWhereHas($relacion, fn (Builder $r) => $r->where($columna, 'like', "%{$palabra}%"));
                }
            });
        }

        return $query;
    }
}
