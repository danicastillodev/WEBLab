<?php

namespace App\Models;

use App\Models\Concerns\TieneAsociaciones;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Propietario extends Model
{
    use TieneAsociaciones;

    protected $fillable = ['nombre', 'apellidos', 'curp', 'rfc', 'telefono'];

    public function direcciones(): HasMany
    {
        return $this->hasMany(Direccion::class);
    }

    public function explotaciones(): HasMany
    {
        return $this->hasMany(Explotacion::class);
    }

    protected function asociaciones(): array
    {
        return [
            'Historias clínicas' => HistoriaClinica::where('propietario_id', $this->id),
            'Notas de pago' => NotaPago::where('propietario_id', $this->id),
        ];
    }
}
