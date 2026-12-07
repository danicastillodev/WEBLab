<?php

namespace App\Diagnosticos\Bloques;

use App\Diagnosticos\Bloque;
use App\Models\Diagnostico;
use App\Models\Muestra;

/**
 * Microorganismos aislados en Bacteriología, uno por fila con la muestra u
 * órgano de donde salió: "PULMÓN — Pasteurella multocida".
 */
class AislamientoBacteriano extends Bloque
{
    public const MAXIMO_FILAS = 30;

    public function clave(): string
    {
        return 'aislamientos';
    }

    public function reglas(bool $emitir, Muestra $muestra): array
    {
        return [
            'filas' => ['nullable', 'array', 'max:'.self::MAXIMO_FILAS],
            'filas.*.muestra' => ['required', 'string', 'max:100'],
            'filas.*.microorganismo' => ['required', 'string', 'max:150'],
        ];
    }

    public function guardar(Diagnostico $diagnostico, array $datos): void
    {
        $this->guardarEnExtras($diagnostico, [
            'filas' => array_values(array_map(fn (array $f) => [
                'muestra' => $f['muestra'],
                'microorganismo' => $f['microorganismo'],
            ], $datos['filas'] ?? [])),
        ]);
    }

    public function valor(?Diagnostico $diagnostico): array
    {
        return ['filas' => $diagnostico?->extras[$this->clave()]['filas'] ?? []];
    }
}
