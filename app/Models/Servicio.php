<?php

namespace App\Models;

use App\Models\Concerns\TieneAsociaciones;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Servicio extends Model
{
    use TieneAsociaciones;

    protected static function booted(): void
    {
        static::creating(function (self $servicio) {
            $servicio->numero ??= static::siguienteNumero();
        });

        // Un análisis desactivado arrastra a sus productos; al reactivarlo
        // los productos se quedan como estén y se reactivan uno por uno.
        static::updated(function (self $servicio) {
            if ($servicio->wasChanged('activo') && ! $servicio->activo) {
                $servicio->productos()->where('activo', true)->update(['activo' => false]);
            }
        });
    }

    protected $fillable = [
        'clave', 'siglas', 'descripcion', 'nombre_analisis', 'metodo_id', 'categoria_id',
        'area_id', 'analista_id', 'referencias', 'compuesto', 'independiente', 'activo',
    ];

    protected $casts = [
        'activo' => 'boolean',
        'compuesto' => 'boolean',
        'independiente' => 'boolean',
    ];

    /**
     * Si es una necropsia (siglas NECR...): en su diagnóstico se agregan
     * análisis complementarios y el resultado de cada muestra es opcional.
     */
    public function esNecropsia(): bool
    {
        return str_starts_with(mb_strtoupper((string) $this->siglas), 'NECR');
    }

    /** Si es un PCR de influenza aviar: su hoja de resultados lleva el QR de validación. */
    public function esInfluenzaAviarPcr(): bool
    {
        $descripcion = mb_strtoupper((string) $this->descripcion);

        return str_contains($descripcion, 'INFLUENZA AVIAR') && str_contains($descripcion, 'PCR');
    }

    /**
     * Si es Bacteriología general (siglas BACTG): el resultado de cada muestra
     * se dice "Con crecimiento" / "Sin crecimiento" en lugar de positivo o
     * negativo. Debe coincidir con Pages/Diagnosticos/_resultados.js.
     */
    public function esBacteriologiaGeneral(): bool
    {
        return mb_strtoupper((string) $this->siglas) === 'BACTG';
    }

    /**
     * Si es el antibiograma (siglas ANTB): los archivos de la información
     * adicional de su diagnóstico se imprimen como anexos de la hoja de
     * resultados.
     */
    public function imprimeAnexos(): bool
    {
        return mb_strtoupper((string) $this->siglas) === 'ANTB';
    }

    /** Cómo se muestra el resultado ("positivo", "negativo"...) de una muestra de este análisis. */
    public function etiquetaResultado(string $resultado): string
    {
        if ($this->esBacteriologiaGeneral()) {
            return match ($resultado) {
                'positivo' => 'Con crecimiento',
                'negativo' => 'Sin crecimiento',
                default => ucfirst($resultado),
            };
        }

        return ucfirst($resultado);
    }

    public function area(): BelongsTo
    {
        return $this->belongsTo(Area::class);
    }

    public function metodo(): BelongsTo
    {
        return $this->belongsTo(Metodo::class);
    }

    public function categoria(): BelongsTo
    {
        return $this->belongsTo(Categoria::class);
    }

    public function analista(): BelongsTo
    {
        return $this->belongsTo(Analista::class);
    }

    /** Normas del análisis, en el orden en que se imprimen en la hoja de resultados. */
    public function normas(): BelongsToMany
    {
        return $this->belongsToMany(Norma::class)->withPivot('orden')->orderByPivot('orden');
    }

    public function tiposMuestra(): BelongsToMany
    {
        return $this->belongsToMany(TipoMuestra::class);
    }

    public function productos(): HasMany
    {
        return $this->hasMany(Producto::class);
    }

    /**
     * Siguiente número consecutivo global de servicio.
     *
     * Debe llamarse dentro de una transacción: el lockForUpdate evita que dos
     * altas simultáneas tomen el mismo número.
     */
    public static function siguienteNumero(): int
    {
        $ultimo = static::lockForUpdate()->max('numero');

        return ((int) $ultimo) + 1;
    }

    protected function asociaciones(): array
    {
        return [
            'Muestras' => Muestra::where('servicio_id', $this->id),
            'Productos' => $this->productos(),
        ];
    }
}
