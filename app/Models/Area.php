<?php

namespace App\Models;

use App\Diagnosticos\PerfilDiagnostico;
use App\Models\Concerns\TieneAsociaciones;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Area extends Model
{
    use TieneAsociaciones;

    protected $fillable = ['nombre', 'perfil_diagnostico', 'analista_responsable_id'];

    protected $attributes = [
        'perfil_diagnostico' => 'general',
    ];

    protected function casts(): array
    {
        return [
            'perfil_diagnostico' => PerfilDiagnostico::class,
        ];
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)->withTimestamps();
    }

    /** Quien firma como analista los resultados emitidos en esta área. */
    public function analistaResponsable(): BelongsTo
    {
        return $this->belongsTo(Analista::class);
    }

    protected function asociaciones(): array
    {
        return [
            // Los usuarios no impiden eliminar: sólo se quitan sus membresías.
            'Análisis' => Servicio::where('area_id', $this->id),
        ];
    }
}
