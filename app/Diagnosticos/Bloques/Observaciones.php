<?php

namespace App\Diagnosticos\Bloques;

use App\Diagnosticos\Bloque;
use App\Models\Diagnostico;
use App\Models\Muestra;

/** Observaciones en texto libre, guardadas con el diagnóstico. */
class Observaciones extends Bloque
{
    public const MAXIMO = 2000;

    public function clave(): string
    {
        return 'observaciones';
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
