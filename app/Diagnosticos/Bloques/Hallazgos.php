<?php

namespace App\Diagnosticos\Bloques;

use App\Diagnosticos\Bloque;
use App\Models\Diagnostico;
use App\Models\Muestra;

/**
 * Hallazgos de la necropsia o del estudio histopatológico, en texto libre.
 * Es el campo Hallazgos que el sistema anterior usaba en Patología; va en la
 * hoja de resultados, arriba del resultado.
 */
class Hallazgos extends Bloque
{
    public const MAXIMO = 8000;

    public function clave(): string
    {
        return 'hallazgos';
    }

    public function reglas(bool $emitir, Muestra $muestra): array
    {
        return ['texto' => ['nullable', 'string', 'max:'.self::MAXIMO]];
    }

    public function guardar(Diagnostico $diagnostico, array $datos): void
    {
        $this->guardarEnExtras($diagnostico, ['texto' => $datos['texto'] ?? null]);
    }

    public function props(Muestra $muestra, ?Diagnostico $diagnostico): array
    {
        return ['maximo' => self::MAXIMO];
    }
}
