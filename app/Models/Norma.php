<?php

namespace App\Models;

use App\Models\Concerns\TieneAsociaciones;
use App\Support\TextoConFormato;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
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

    /**
     * Leyenda que se imprime en la hoja de resultados. Se guarda como HTML con
     * negritas, cursivas, subrayado y saltos de línea, nada más.
     */
    protected function descripcion(): Attribute
    {
        return Attribute::set(fn (?string $valor) => TextoConFormato::limpiar($valor));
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
