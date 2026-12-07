<?php

namespace App\Diagnosticos\Bloques;

use App\Diagnosticos\Bloque;
use App\Models\Diagnostico;
use App\Models\Muestra;

/**
 * Detección de β-agonistas (clenbuterol) por ELISA en Toxicología: el
 * analito, el punto de corte en ppb y la concentración de cada muestra. Con
 * ellos se arma el texto del resultado; una muestra en o sobre el punto de
 * corte es positiva.
 */
class BetaAgonistas extends Bloque
{
    public const ANALITO = 'CLENBUTEROL';

    public const MAXIMO_FILAS = 200;

    public function clave(): string
    {
        return 'beta_agonistas';
    }

    public function reglas(bool $emitir, Muestra $muestra): array
    {
        return [
            'analito' => ['required', 'string', 'max:50'],
            'punto_corte' => ['nullable', 'numeric', 'gt:0', 'max:1000', 'required_with:'.$this->campo('filas')],
            'filas' => ['nullable', 'array', 'max:'.self::MAXIMO_FILAS],
            'filas.*.identificacion' => ['required', 'string', 'max:50'],
            'filas.*.concentracion' => ['required', 'numeric', 'min:0', 'max:100000'],
        ];
    }

    public function guardar(Diagnostico $diagnostico, array $datos): void
    {
        $this->guardarEnExtras($diagnostico, [
            'analito' => $datos['analito'],
            'punto_corte' => isset($datos['punto_corte']) ? (float) $datos['punto_corte'] : null,
            'filas' => array_values(array_map(fn (array $f) => [
                'identificacion' => $f['identificacion'],
                'concentracion' => (float) $f['concentracion'],
            ], $datos['filas'] ?? [])),
        ]);
    }

    public function valor(?Diagnostico $diagnostico): array
    {
        $guardado = $diagnostico?->extras[$this->clave()] ?? [];

        return [
            'analito' => $guardado['analito'] ?? self::ANALITO,
            'punto_corte' => $guardado['punto_corte'] ?? '',
            'filas' => $guardado['filas'] ?? [],
        ];
    }

    public function props(Muestra $muestra, ?Diagnostico $diagnostico): array
    {
        return ['maximoFilas' => self::MAXIMO_FILAS];
    }
}
