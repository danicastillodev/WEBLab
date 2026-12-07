<?php

namespace App\Diagnosticos\Bloques;

use App\Diagnosticos\Bloque;
use App\Models\Diagnostico;
use App\Models\Muestra;

/**
 * Botón para generar el texto del resultado con las muestras capturadas:
 * "{n} MUESTRAS DE {TIPO} {RESULTADO} Y {n2} MUESTRAS DE {TIPO2} {RESULTADO2}
 * A ANTICUERPOS CONTRA {ANÁLISIS}". Todo ocurre en el navegador: no guarda
 * nada propio.
 */
class GeneradorSerologia extends Bloque
{
    public function clave(): string
    {
        return 'generador_serologia';
    }

    public function props(Muestra $muestra, ?Diagnostico $diagnostico): array
    {
        return ['analisis' => $muestra->servicio?->descripcion ?? ''];
    }
}
