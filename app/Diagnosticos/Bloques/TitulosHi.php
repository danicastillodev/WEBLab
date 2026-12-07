<?php

namespace App\Diagnosticos\Bloques;

use App\Diagnosticos\Bloque;
use App\Models\Diagnostico;
use App\Models\Muestra;
use Illuminate\Validation\Rule;

/**
 * Títulos de inhibición de la hemoaglutinación por muestra. Se guarda el
 * denominador de la dilución (1:16 → 16; 0 es "menor a 1:2"); la media
 * geométrica se calcula al mostrarlos.
 */
class TitulosHi extends Bloque
{
    public const DILUCIONES = [0, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096];

    public const MAXIMO_FILAS = 200;

    public function clave(): string
    {
        return 'titulos_hi';
    }

    public function reglas(bool $emitir, Muestra $muestra): array
    {
        return [
            'filas' => ['nullable', 'array', 'max:'.self::MAXIMO_FILAS],
            'filas.*.identificacion' => ['required', 'string', 'max:50'],
            'filas.*.titulo' => ['required', 'integer', Rule::in(self::DILUCIONES)],
        ];
    }

    public function guardar(Diagnostico $diagnostico, array $datos): void
    {
        $this->guardarEnExtras($diagnostico, [
            'filas' => array_values(array_map(fn (array $f) => [
                'identificacion' => $f['identificacion'],
                'titulo' => (int) $f['titulo'],
            ], $datos['filas'] ?? [])),
        ]);
    }

    public function valor(?Diagnostico $diagnostico): array
    {
        return ['filas' => $diagnostico?->extras[$this->clave()]['filas'] ?? []];
    }

    public function props(Muestra $muestra, ?Diagnostico $diagnostico): array
    {
        return ['diluciones' => self::DILUCIONES, 'maximoFilas' => self::MAXIMO_FILAS];
    }
}
