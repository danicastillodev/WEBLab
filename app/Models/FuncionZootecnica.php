<?php

namespace App\Models;

use App\Models\Concerns\TieneAsociaciones;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class FuncionZootecnica extends Model
{
    use TieneAsociaciones;

    protected $fillable = ['nombre'];

    public function especies(): BelongsToMany
    {
        return $this->belongsToMany(Especie::class, 'especie_funcion_zootecnica');
    }

    protected function asociaciones(): array
    {
        return [
            'Historias clínicas' => HistoriaClinica::where('funcion_zootecnica_id', $this->id),
        ];
    }
}
