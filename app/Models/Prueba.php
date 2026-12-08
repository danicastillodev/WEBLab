<?php

namespace App\Models;

use App\Models\Concerns\TieneAsociaciones;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Prueba extends Model
{
    use TieneAsociaciones;

    protected $fillable = ['nombre', 'especie_id', 'producto_id'];

    public function especie(): BelongsTo
    {
        return $this->belongsTo(Especie::class);
    }

    public function producto(): BelongsTo
    {
        return $this->belongsTo(Producto::class);
    }

    public function tiposMuestra(): HasMany
    {
        return $this->hasMany(TipoMuestra::class);
    }

    protected function asociaciones(): array
    {
        return [
            'Muestras' => Muestra::where('prueba_id', $this->id),
        ];
    }
}
