<?php

namespace App\Diagnosticos\Bloques;

use App\Diagnosticos\Bloque;
use App\Models\Diagnostico;
use App\Models\Muestra;
use Illuminate\Validation\Rule;

/**
 * Antibiograma por difusión en disco (Kirby-Bauer): el microorganismo
 * probado y, por antibiótico, el halo de inhibición en mm y su
 * interpretación (sensible, intermedio o resistente).
 */
class Antibiograma extends Bloque
{
    public const INTERPRETACIONES = ['S', 'I', 'R'];

    public const MAXIMO_FILAS = 40;

    public function clave(): string
    {
        return 'antibiograma';
    }

    public function reglas(bool $emitir, Muestra $muestra): array
    {
        return [
            'microorganismo' => ['nullable', 'string', 'max:150', 'required_with:'.$this->campo('filas')],
            'filas' => ['nullable', 'array', 'max:'.self::MAXIMO_FILAS],
            'filas.*.antibiotico' => ['required', 'string', 'max:100'],
            'filas.*.halo' => ['nullable', 'integer', 'min:0', 'max:60'],
            'filas.*.interpretacion' => ['required', Rule::in(self::INTERPRETACIONES)],
        ];
    }

    public function guardar(Diagnostico $diagnostico, array $datos): void
    {
        $this->guardarEnExtras($diagnostico, [
            'microorganismo' => $datos['microorganismo'] ?? null,
            'filas' => array_values(array_map(fn (array $f) => [
                'antibiotico' => $f['antibiotico'],
                'halo' => isset($f['halo']) ? (int) $f['halo'] : null,
                'interpretacion' => $f['interpretacion'],
            ], $datos['filas'] ?? [])),
        ]);
    }

    public function valor(?Diagnostico $diagnostico): array
    {
        $guardado = $diagnostico?->extras[$this->clave()] ?? [];

        return ['microorganismo' => $guardado['microorganismo'] ?? '', 'filas' => $guardado['filas'] ?? []];
    }
}
