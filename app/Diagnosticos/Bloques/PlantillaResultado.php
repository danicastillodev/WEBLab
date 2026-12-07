<?php

namespace App\Diagnosticos\Bloques;

use App\Diagnosticos\Bloque;
use App\Models\Diagnostico;
use App\Models\Muestra;
use App\Models\PlantillaResultado as Plantilla;

/**
 * Elegir una plantilla del catálogo y generar el texto del resultado con las
 * cantidades de las muestras. Todo ocurre en el navegador: no guarda nada propio.
 */
class PlantillaResultado extends Bloque
{
    public function clave(): string
    {
        return 'plantilla_resultado';
    }

    public function props(Muestra $muestra, ?Diagnostico $diagnostico): array
    {
        return [
            'plantillas' => Plantilla::orderBy('nombre')
                ->get(['id', 'nombre', 'muestra_singular', 'muestra_plural', 'texto', 'repetir_muestra']),
        ];
    }
}
