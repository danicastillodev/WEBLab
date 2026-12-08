<?php

namespace App\Models;

use App\Models\Concerns\TieneAsociaciones;
use Illuminate\Database\Eloquent\Model;

class Estado extends Model
{
    use TieneAsociaciones;

    protected $fillable = ['nombre', 'clave'];

    protected function asociaciones(): array
    {
        return [
            'Municipios' => Municipio::where('estado_id', $this->id),
            'Clientes' => Cliente::where('estado_id', $this->id),
            'Direcciones de propietarios' => Direccion::where('estado_id', $this->id),
            'Explotaciones' => Explotacion::where('estado_id', $this->id),
            'Datos generales del laboratorio' => DatosGeneral::where('estado_id', $this->id),
        ];
    }
}
