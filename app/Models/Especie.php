<?php

namespace App\Models;

use App\Models\Concerns\TieneAsociaciones;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Especie extends Model
{
    use TieneAsociaciones;

    protected $fillable = ['nombre'];

    public function razas(): HasMany
    {
        return $this->hasMany(Raza::class);
    }

    public function pruebas(): HasMany
    {
        return $this->hasMany(Prueba::class);
    }

    public function funcionesZootecnicas(): BelongsToMany
    {
        return $this->belongsToMany(FuncionZootecnica::class, 'especie_funcion_zootecnica');
    }

    protected function asociaciones(): array
    {
        return [
            'Historias clínicas' => HistoriaClinica::where('especie_id', $this->id),
            'Razas' => $this->razas(),
            'Pruebas' => $this->pruebas(),
        ];
    }
}
