<?php

namespace App\Diagnosticos;

use App\Diagnosticos\Bloques\AislamientoBacteriano;
use App\Diagnosticos\Bloques\AislamientoViral;
use App\Diagnosticos\Bloques\Antibiograma;
use App\Diagnosticos\Bloques\BetaAgonistas;
use App\Diagnosticos\Bloques\CultivoMicobacterias;
use App\Diagnosticos\Bloques\Eliminacion;
use App\Diagnosticos\Bloques\GeneradorBrucella;
use App\Diagnosticos\Bloques\GeneradorMuestras;
use App\Diagnosticos\Bloques\Hallazgos;
use App\Diagnosticos\Bloques\InformacionAdicional;
use App\Diagnosticos\Bloques\Observaciones;
use App\Diagnosticos\Bloques\PlantillaResultado;
use App\Diagnosticos\Bloques\TitulosHi;

/**
 * Perfil de captura de diagnóstico de un área: qué bloques agrega al
 * formulario común. Se asigna a cada área desde su catálogo.
 */
enum PerfilDiagnostico: string
{
    case General = 'general';
    case Brucella = 'brucella';
    case Pcr = 'pcr';
    case Serologia = 'serologia';
    case Patologia = 'patologia';
    case Bacteriologia = 'bacteriologia';
    case Virologia = 'virologia';
    case Toxicologia = 'toxicologia';
    case Tuberculosis = 'tuberculosis';
    case Recepcion = 'recepcion';

    public function etiqueta(): string
    {
        return match ($this) {
            self::General => 'General',
            self::Brucella => 'Brucella',
            self::Pcr => 'PCR',
            self::Serologia => 'Serología',
            self::Patologia => 'Patología',
            self::Bacteriologia => 'Bacteriología',
            self::Virologia => 'Virología',
            self::Toxicologia => 'Toxicología',
            self::Tuberculosis => 'Tuberculosis',
            self::Recepcion => 'Recepción',
        };
    }

    /** @return list<Bloque> */
    public function bloques(): array
    {
        $clases = match ($this) {
            self::General => [],
            self::Brucella => [GeneradorBrucella::class],
            self::Pcr => [GeneradorMuestras::class],
            self::Serologia => [PlantillaResultado::class, Observaciones::class, InformacionAdicional::class],
            self::Patologia => [Hallazgos::class, Observaciones::class, InformacionAdicional::class],
            self::Bacteriologia => [AislamientoBacteriano::class, Antibiograma::class, Observaciones::class, InformacionAdicional::class],
            self::Virologia => [AislamientoViral::class, TitulosHi::class, Observaciones::class],
            self::Toxicologia => [BetaAgonistas::class, Observaciones::class],
            self::Tuberculosis => [CultivoMicobacterias::class, Observaciones::class, InformacionAdicional::class],
            self::Recepcion => [Eliminacion::class, Observaciones::class],
        };

        return array_map(fn (string $clase) => new $clase, $clases);
    }

    /**
     * Si al emitir hace falta capturar muestras. En las necropsias, la
     * bacteriología de TB y las eliminaciones el sistema anterior emitía sin
     * ellas: basta con el texto del resultado.
     */
    public function requiereMuestras(): bool
    {
        return ! in_array($this, [self::Patologia, self::Tuberculosis, self::Recepcion], true);
    }

    /**
     * Si los identificadores de cada fila de muestras son una lista (uno por
     * muestra) que se cuenta contra la cantidad. Sólo en Brucelosis; en las
     * demás áreas son texto libre.
     */
    public function cuentaIdentificadores(): bool
    {
        return $this === self::Brucella;
    }

    /** @return list<array{value: string, label: string}> */
    public static function opciones(): array
    {
        return array_map(fn (self $p) => ['value' => $p->value, 'label' => $p->etiqueta()], self::cases());
    }
}
