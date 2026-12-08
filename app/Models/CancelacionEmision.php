<?php

namespace App\Models;

use DateTimeInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Una emisión de diagnóstico que un administrador canceló. */
class CancelacionEmision extends Model
{
    protected $table = 'cancelaciones_emision';

    protected $fillable = ['diagnostico_id', 'user_id', 'fecha_emision'];

    /** En hora local, como las demás fechas que se muestran tal cual. */
    protected function serializeDate(DateTimeInterface $date): string
    {
        return $date->format('Y-m-d H:i:s');
    }

    public function diagnostico(): BelongsTo
    {
        return $this->belongsTo(Diagnostico::class);
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
