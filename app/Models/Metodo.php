<?php

namespace App\Models;

use App\Models\Concerns\TieneAsociaciones;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Metodo extends Model
{
    use TieneAsociaciones;

    protected $fillable = ['nombre'];

    public function servicios(): HasMany
    {
        return $this->hasMany(Servicio::class);
    }

    protected function asociaciones(): array
    {
        return [
            'Análisis' => $this->servicios(),
        ];
    }
}
