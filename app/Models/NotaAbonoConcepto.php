<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NotaAbonoConcepto extends Model
{
    protected $fillable = [
        'nota_abono_id',
        'descripcion',
        'importe',
    ];

    protected $casts = [
        'importe' => 'decimal:2',
    ];

    public function notaAbono(): BelongsTo
    {
        return $this->belongsTo(NotaAbono::class);
    }
}
