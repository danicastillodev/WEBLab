<?php

namespace App\Models;

use App\Models\Concerns\TieneAsociaciones;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Facades\DB;

class TipoMuestra extends Model
{
    use TieneAsociaciones;

    protected $fillable = ['prueba_id', 'nombre'];

    public function prueba(): BelongsTo
    {
        return $this->belongsTo(Prueba::class);
    }

    public function servicios(): BelongsToMany
    {
        return $this->belongsToMany(Servicio::class);
    }

    /**
     * Catálogo general de tipos de muestra (los que no cuelgan de una prueba).
     */
    public function scopeGeneral(Builder $query): void
    {
        $query->whereNull('prueba_id');
    }

    protected function asociaciones(): array
    {
        return [
            'Análisis' => $this->servicios(),
            'Muestras' => Muestra::where('tipo_muestra_id', $this->id)
                ->orWhereIn('id', DB::table('muestra_tipo_muestra')->where('tipo_muestra_id', $this->id)->select('muestra_id')),
        ];
    }
}
