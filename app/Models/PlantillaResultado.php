<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Plantilla del texto del resultado: "{cantidad} {muestra} {RESULTADO} ... {texto}".
 * Con repetir_muestra el tipo de muestra se repite en cada grupo
 * ("3 SUEROS SANGUINEOS NEGATIVOS Y 1 SUERO SANGUINEO POSITIVO"); sin él,
 * sólo en el primero ("4 MUESTRAS DE FLUIDOS ORALES POSITIVOS Y 3 NEGATIVOS").
 */
class PlantillaResultado extends Model
{
    protected $table = 'plantillas_resultado';

    protected $fillable = ['nombre', 'muestra_singular', 'muestra_plural', 'texto', 'repetir_muestra'];

    protected function casts(): array
    {
        return [
            'repetir_muestra' => 'boolean',
        ];
    }
}
