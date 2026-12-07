<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Auth;

class NotaAbono extends Model
{
    // Eloquent pluralizaría a "nota_abonos"; la tabla real es "notas_abono".
    protected $table = 'notas_abono';

    /**
     * Conceptos de nota de abono del sistema anterior (facturacionconceptos
     * con IdTipoDocumento = 2), sin los repetidos.
     */
    public const CONCEPTOS = [
        'Servicios de diagnóstico',
        'Laboratorio',
        'Inocuidad',
        'Sanidad bovina y bioseguridad',
        'Sanidad ovina y caprina, bioseguridad',
        'Tuberculosis bovina, bioseguridad y trazabilidad',
    ];

    protected static function booted(): void
    {
        static::creating(function (self $notaAbono) {
            $notaAbono->created_by ??= Auth::id();
        });
    }

    protected $fillable = [
        'folio',
        'fecha',
        'cliente_id',
        'concepto',
        'tipo_pago',
        'observaciones',
        'subtotal',
        'iva_porcentaje',
        'iva_monto',
        'total',
        'cancelada',
        'motivo_cancelacion',
        'cancelada_at',
        'cancelada_por',
        'created_by',
    ];

    protected $casts = [
        'fecha' => 'date:Y-m-d',
        'cancelada' => 'boolean',
        'cancelada_at' => 'datetime',
        'subtotal' => 'decimal:2',
        'iva_porcentaje' => 'decimal:2',
        'iva_monto' => 'decimal:2',
        'total' => 'decimal:2',
    ];

    /**
     * Las notas de abono llevan su propia serie de folios, independiente de
     * la de notas de pago. Debe llamarse dentro de una transacción.
     */
    public static function siguienteFolio(): int
    {
        return (int) static::query()->lockForUpdate()->max('folio') + 1;
    }

    public function cliente(): BelongsTo
    {
        return $this->belongsTo(Cliente::class);
    }

    public function creadoPor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function conceptos(): HasMany
    {
        return $this->hasMany(NotaAbonoConcepto::class);
    }
}
