<?php

namespace App\Diagnosticos\Bloques;

use App\Diagnosticos\Bloque;

/**
 * Plantillas para el texto del resultado de tuberculosis: todas negativas
 * (con cantidad y tipo de muestra), negativo, aislamiento positivo
 * pendiente de bioquímicas o positivo a Mycobacterium bovis. Todo ocurre en
 * el navegador: no guarda nada propio.
 */
class GeneradorTuberculosis extends Bloque
{
    public function clave(): string
    {
        return 'generador_tuberculosis';
    }
}
