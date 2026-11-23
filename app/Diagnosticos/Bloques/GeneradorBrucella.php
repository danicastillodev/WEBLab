<?php

namespace App\Diagnosticos\Bloques;

use App\Diagnosticos\Bloque;

/**
 * Bacteria, prueba y botón para generar el texto del resultado a partir de
 * las muestras. Todo ocurre en el navegador: no guarda nada propio.
 */
class GeneradorBrucella extends Bloque
{
    public function clave(): string
    {
        return 'generador_brucella';
    }
}
