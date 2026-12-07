<?php

namespace App\Diagnosticos\Bloques;

use App\Diagnosticos\Bloque;
use App\Models\Diagnostico;
use App\Models\Muestra;

/**
 * Recepción no diagnostica: elimina cadáveres por hidrólisis alcalina y
 * recolecta RPBI. Se registra el peso eliminado y el folio del manifiesto de
 * entrega, transporte y recepción.
 */
class Eliminacion extends Bloque
{
    public function clave(): string
    {
        return 'eliminacion';
    }

    public function reglas(bool $emitir, Muestra $muestra): array
    {
        return [
            'peso_kg' => [$emitir ? 'required' : 'nullable', 'numeric', 'gt:0', 'max:100000'],
            'manifiesto' => ['nullable', 'string', 'max:50'],
        ];
    }

    public function guardar(Diagnostico $diagnostico, array $datos): void
    {
        $this->guardarEnExtras($diagnostico, [
            'peso_kg' => isset($datos['peso_kg']) ? (float) $datos['peso_kg'] : null,
            'manifiesto' => $datos['manifiesto'] ?? null,
        ]);
    }
}
