<?php

namespace App\Models;

use App\Models\Concerns\TieneAsociaciones;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Municipio extends Model
{
    use TieneAsociaciones;

    protected $fillable = ['nombre', 'estado_id'];

    public function estado(): BelongsTo
    {
        return $this->belongsTo(Estado::class);
    }

    protected function asociaciones(): array
    {
        return [
            'Clientes' => Cliente::where('municipio_id', $this->id),
            'Direcciones de propietarios' => Direccion::where('municipio_id', $this->id),
            'Explotaciones' => Explotacion::where('municipio_id', $this->id),
            'Datos generales del laboratorio' => DatosGeneral::where('municipio_id', $this->id),
        ];
    }
}
