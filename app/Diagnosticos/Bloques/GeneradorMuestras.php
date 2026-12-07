<?php

namespace App\Diagnosticos\Bloques;

use App\Diagnosticos\Bloque;

/**
 * Botón para generar el texto del resultado con una línea por muestra
 * capturada: "{CANTIDAD} {TIPO DE MUESTRA} {RESULTADO}". Todo ocurre en el
 * navegador: no guarda nada propio.
 */
class GeneradorMuestras extends Bloque
{
    public function clave(): string
    {
        return 'generador_muestras';
    }
}
