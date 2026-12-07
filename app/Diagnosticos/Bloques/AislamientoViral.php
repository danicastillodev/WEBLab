<?php

namespace App\Diagnosticos\Bloques;

use App\Diagnosticos\Bloque;
use App\Models\Diagnostico;
use App\Models\Muestra;
use Illuminate\Validation\Rule;

/**
 * Aislamiento en embrión de pollo (Newcastle, Influenza aviar): cuántos
 * pases se hicieron, si el líquido alantoideo hemoaglutinó y qué virus se
 * identificó.
 */
class AislamientoViral extends Bloque
{
    public const HEMOAGLUTINACION = ['positiva', 'negativa'];

    public function clave(): string
    {
        return 'aislamiento_viral';
    }

    public function reglas(bool $emitir, Muestra $muestra): array
    {
        return [
            'pases' => ['nullable', 'integer', 'min:1', 'max:5'],
            'hemoaglutinacion' => ['nullable', Rule::in(self::HEMOAGLUTINACION)],
            'virus' => ['nullable', 'string', 'max:150'],
        ];
    }

    public function guardar(Diagnostico $diagnostico, array $datos): void
    {
        $this->guardarEnExtras($diagnostico, [
            'pases' => isset($datos['pases']) ? (int) $datos['pases'] : null,
            'hemoaglutinacion' => $datos['hemoaglutinacion'] ?? null,
            'virus' => $datos['virus'] ?? null,
        ]);
    }
}
