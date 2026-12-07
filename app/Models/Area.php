<?php

namespace App\Models;

use App\Diagnosticos\PerfilDiagnostico;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Area extends Model
{
    protected $fillable = ['nombre', 'perfil_diagnostico'];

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
}
