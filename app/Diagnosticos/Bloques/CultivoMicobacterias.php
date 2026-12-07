<?php

namespace App\Diagnosticos\Bloques;

use App\Diagnosticos\Bloque;
use App\Models\Diagnostico;
use App\Models\Muestra;
use Illuminate\Validation\Rule;

/**
 * Bacteriología de tuberculosis (NOM-031-ZOO-1995): baciloscopia Ziehl-Neelsen,
 * crecimiento en Stonebrink y Lowenstein-Jensen, semanas de incubación,
 * pruebas bioquímicas de tipificación y la micobacteria identificada.
 */
class CultivoMicobacterias extends Bloque
{
    public const LECTURAS = ['positiva', 'negativa'];

    public const CRECIMIENTO = ['con_crecimiento', 'sin_crecimiento', 'contaminado'];

    /** Pruebas bioquímicas de tipificación, por clave. */
    public const BIOQUIMICAS = [
        'niacina' => 'Niacina',
        'nitratos' => 'Reducción de nitratos',
        'catalasa_68' => 'Catalasa a 68 °C',
        'pirazinamidasa' => 'Pirazinamidasa',
        'tch' => 'Sensibilidad a TCH',
    ];

    public const IDENTIFICACIONES = [
        'Mycobacterium bovis',
        'Mycobacterium tuberculosis',
        'Micobacteria no tuberculosa',
        'Sin aislamiento',
    ];

    /** Semanas de incubación que pide la norma antes de dar un cultivo por negativo. */
    public const SEMANAS = 8;

    public function clave(): string
    {
        return 'cultivo_micobacterias';
    }

    public function reglas(bool $emitir, Muestra $muestra): array
    {
        return [
            'baciloscopia' => ['nullable', Rule::in(self::LECTURAS)],
            'stonebrink' => ['nullable', Rule::in(self::CRECIMIENTO)],
            'lowenstein_jensen' => ['nullable', Rule::in(self::CRECIMIENTO)],
            'semanas' => ['nullable', 'integer', 'min:1', 'max:12'],
            'bioquimicas' => ['nullable', 'array:'.implode(',', array_keys(self::BIOQUIMICAS))],
            'bioquimicas.*' => ['nullable', Rule::in(self::LECTURAS)],
            // Al emitir ya tiene que saberse qué creció (o que no creció nada).
            'identificacion' => [$emitir ? 'required' : 'nullable', Rule::in(self::IDENTIFICACIONES)],
        ];
    }

    public function guardar(Diagnostico $diagnostico, array $datos): void
    {
        $this->guardarEnExtras($diagnostico, [
            'baciloscopia' => $datos['baciloscopia'] ?? null,
            'stonebrink' => $datos['stonebrink'] ?? null,
            'lowenstein_jensen' => $datos['lowenstein_jensen'] ?? null,
            'semanas' => isset($datos['semanas']) ? (int) $datos['semanas'] : null,
            'bioquimicas' => array_filter($datos['bioquimicas'] ?? []),
            'identificacion' => $datos['identificacion'] ?? null,
        ]);
    }

    public function valor(?Diagnostico $diagnostico): array
    {
        $guardado = $diagnostico?->extras[$this->clave()] ?? [];

        return [
            'baciloscopia' => $guardado['baciloscopia'] ?? '',
            'stonebrink' => $guardado['stonebrink'] ?? '',
            'lowenstein_jensen' => $guardado['lowenstein_jensen'] ?? '',
            'semanas' => $guardado['semanas'] ?? self::SEMANAS,
            'bioquimicas' => (object) ($guardado['bioquimicas'] ?? []),
            'identificacion' => $guardado['identificacion'] ?? '',
        ];
    }

    public function props(Muestra $muestra, ?Diagnostico $diagnostico): array
    {
        return ['bioquimicas' => self::BIOQUIMICAS, 'identificaciones' => self::IDENTIFICACIONES];
    }
}
