<?php

namespace App\Models;

use App\Models\Concerns\TieneAsociaciones;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Raza extends Model
{
    use TieneAsociaciones;

    protected $fillable = ['nombre', 'especie_id'];

    public function especie(): BelongsTo
    {
        return $this->belongsTo(Especie::class);
    }

    protected function asociaciones(): array
    {
        return [
            'Historias clínicas' => HistoriaClinica::where('raza_id', $this->id),
        ];
    }
}
