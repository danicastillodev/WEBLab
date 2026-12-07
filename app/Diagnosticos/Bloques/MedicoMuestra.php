<?php

namespace App\Diagnosticos\Bloques;

use App\Diagnosticos\Bloque;
use App\Models\Diagnostico;
use App\Models\Muestra;

/**
 * Médico que tomó la muestra, en texto libre. En los PCR de influenza es
 * obligatorio para emitir; en los demás PCR es opcional.
 */
class MedicoMuestra extends Bloque
{
    public const MAXIMO = 150;

    public function clave(): string
    {
        return 'medico_muestra';
    }

    public function reglas(bool $emitir, Muestra $muestra): array
    {
        $requerido = $emitir && self::esInfluenza($muestra);

        return ['nombre' => [$requerido ? 'required' : 'nullable', 'string', 'max:'.self::MAXIMO]];
    }

    public function guardar(Diagnostico $diagnostico, array $datos): void
    {
        $nombre = trim((string) ($datos['nombre'] ?? ''));

        $this->guardarEnExtras($diagnostico, ['nombre' => $nombre === '' ? null : $nombre]);
    }

    public function props(Muestra $muestra, ?Diagnostico $diagnostico): array
    {
        return ['maximo' => self::MAXIMO, 'requerido' => self::esInfluenza($muestra)];
    }

    /** Si el análisis es un PCR de influenza (aviar, porcina...). */
    public static function esInfluenza(Muestra $muestra): bool
    {
        return str_contains(mb_strtoupper((string) $muestra->servicio?->descripcion), 'INFLUENZA');
    }
}
