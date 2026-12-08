<?php

namespace App\Models;

use App\Models\Concerns\TieneAsociaciones;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Norma extends Model
{
    use TieneAsociaciones;

    protected $fillable = ['nombre', 'descripcion', 'activo'];

    protected $attributes = ['activo' => true];

    protected function casts(): array
    {
        return ['activo' => 'boolean'];
    }

    public function servicios(): BelongsToMany
    {
        return $this->belongsToMany(Servicio::class);
    }

    public function scopeActivas(Builder $query): void
    {
        $query->where('activo', true);
    }

    protected function asociaciones(): array
    {
        return [
            'Análisis' => $this->servicios(),
        ];
    }
}
