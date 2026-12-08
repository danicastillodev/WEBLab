<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\Relation;

/**
 * Registros de catálogo que sólo se pueden eliminar si nada importante los usa.
 *
 * Cada modelo declara en asociaciones() las consultas que cuentan lo que lo
 * referencia (historias clínicas, análisis, notas de pago...). Si alguna
 * devuelve registros, el elemento no se puede eliminar: se muestra en su
 * pantalla de detalle y el botón de eliminar aparece deshabilitado.
 */
trait TieneAsociaciones
{
    /**
     * Etiqueta (en plural) => consulta (Builder o Relation) que cuenta los
     * registros asociados.
     *
     * @return array<string, Builder|Relation|\Illuminate\Database\Query\Builder>
     */
    abstract protected function asociaciones(): array;

    /**
     * @return array<int, array{etiqueta: string, total: int}>
     */
    public function conteoAsociaciones(): array
    {
        return collect($this->asociaciones())
            ->map(fn ($consulta, $etiqueta) => ['etiqueta' => $etiqueta, 'total' => (int) $consulta->count()])
            ->values()
            ->all();
    }

    /**
     * Asociaciones con registros, p. ej. ["Historias clínicas (3)"]. Vacío si
     * el registro se puede eliminar.
     *
     * @return array<int, string>
     */
    public function bloqueosParaEliminar(): array
    {
        return collect($this->conteoAsociaciones())
            ->filter(fn ($a) => $a['total'] > 0)
            ->map(fn ($a) => "{$a['etiqueta']} ({$a['total']})")
            ->values()
            ->all();
    }

    public function puedeEliminarse(): bool
    {
        return $this->bloqueosParaEliminar() === [];
    }
}
