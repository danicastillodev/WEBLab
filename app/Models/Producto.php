<?php

namespace App\Models;

use App\Models\Concerns\TieneAsociaciones;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Producto extends Model
{
    use TieneAsociaciones;

    public const UNIDADES_PRECIO = ['muestra', 'grupo', 'analisis'];

    protected $fillable = ['nombre', 'servicio_id', 'precio_unitario', 'unidad_precio', 'activo'];

    protected $casts = [
        'precio_unitario' => 'decimal:2',
        'activo' => 'boolean',
    ];

    public function servicio(): BelongsTo
    {
        return $this->belongsTo(Servicio::class);
    }

    protected function asociaciones(): array
    {
        return [
            'Muestras' => Muestra::where('producto_id', $this->id),
            'Notas de pago' => NotaPagoConcepto::where('producto_id', $this->id)->distinct('nota_pago_id'),
            'Pruebas' => Prueba::where('producto_id', $this->id),
        ];
    }
}
