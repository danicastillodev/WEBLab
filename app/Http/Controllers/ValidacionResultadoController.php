<?php

namespace App\Http\Controllers;

use App\Models\DatosGeneral;
use App\Models\Diagnostico;
use App\Models\HistoriaClinica;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Carbon;

/**
 * Datos públicos de un resultado emitido, por el folio de su QR. Los consulta
 * deploy/validar.php, la página aislada en el dominio principal, así que no
 * requiere sesión: sólo responde con el folio exacto y con estos campos.
 */
class ValidacionResultadoController extends Controller
{
    public function __invoke(string $folio): JsonResponse
    {
        $diagnostico = Diagnostico::where('folio_validacion', strtoupper($folio))
            ->where('estado', Diagnostico::ESTADO_EMITIDO)
            ->with([
                'muestras',
                'muestra.servicio:id,siglas,descripcion',
                'muestra.historiaClinica.propietario:id,nombre,apellidos',
                'muestra.historiaClinica.direccion.municipio:id,nombre',
                'muestra.historiaClinica.direccion.estado:id,nombre',
                'muestra.historiaClinica.funcionZootecnica:id,nombre',
            ])
            ->first();

        // Un folio inexistente y uno de un diagnóstico que se reabrió o se
        // canceló responden igual: el documento no es válido.
        if (! $diagnostico || ! $diagnostico->muestra?->historiaClinica) {
            return response()->json(['valido' => false], 404);
        }

        $muestra = $diagnostico->muestra;
        $historia = $muestra->historiaClinica;
        $laboratorio = DatosGeneral::first();
        $emision = Carbon::parse($diagnostico->fecha_emision);
        $vigencia = $emision->copy()->addDays(Diagnostico::DIAS_VIGENCIA);

        return response()->json([
            'valido' => true,
            'vigente' => now()->startOfDay()->lte($vigencia->copy()->startOfDay()),
            'numero_caso' => $historia->numero_caso,
            'fecha_recepcion' => $this->fecha($historia->fecha_recepcion),
            'fecha_inicio' => $this->fecha($diagnostico->fecha_realizacion),
            'fecha_conclusion' => $this->fecha($diagnostico->fecha_emision),
            'cliente' => trim(($historia->propietario?->nombre ?? '').' '.($historia->propietario?->apellidos ?? '')),
            'resultado' => $this->resultado($diagnostico),
            'laboratorio' => $laboratorio?->nombre_laboratorio,
            'autorizacion' => $laboratorio?->numero_autorizacion,
            'animales_explotacion' => $historia->animales_explotacion,
            'domicilio_cliente' => $this->domicilio($historia),
            'numero_muestras' => $muestra->cantidad,
            'edad' => $this->edad($historia),
            'funcion' => $historia->funcionZootecnica?->nombre,
            'prueba' => $muestra->servicio?->descripcion,
            'responsable_laboratorio' => $laboratorio?->jefe_laboratorio,
            'vigencia' => $vigencia->format('d/m/Y'),
        ]);
    }

    private function fecha(mixed $valor): ?string
    {
        return $valor ? Carbon::parse($valor)->format('d/m/Y') : null;
    }

    /**
     * Sólo el resultado de las muestras: "Negativo", o con cantidades si hubo
     * más de uno: "Negativo (3), Positivo (2)". En Bacteriología general,
     * "Sin crecimiento" / "Con crecimiento".
     */
    private function resultado(Diagnostico $diagnostico): ?string
    {
        $servicio = $diagnostico->muestra?->servicio;

        $porResultado = $diagnostico->muestras
            ->groupBy('resultado')
            ->map(fn ($filas) => $filas->sum('cantidad'));

        if ($porResultado->isEmpty()) {
            return null;
        }

        if ($porResultado->count() === 1) {
            return $servicio?->etiquetaResultado($porResultado->keys()->first()) ?? ucfirst($porResultado->keys()->first());
        }

        return $porResultado
            ->map(fn ($cantidad, $resultado) => ($servicio?->etiquetaResultado($resultado) ?? ucfirst($resultado))." ({$cantidad})")
            ->implode(', ');
    }

    private function domicilio(HistoriaClinica $historia): ?string
    {
        $d = $historia->direccion;
        if (! $d) {
            return null;
        }

        $calle = trim("{$d->calle} {$d->numero_exterior}".($d->numero_interior ? " Int. {$d->numero_interior}" : ''));

        return collect([
            $calle,
            $d->colonia,
            $d->municipio?->nombre,
            $d->estado?->nombre,
            $d->codigo_postal ? "C.P. {$d->codigo_postal}" : null,
        ])->filter()->implode(', ');
    }

    private function edad(HistoriaClinica $historia): string
    {
        return match ($historia->edad_unidad) {
            null, '', 'NR' => 'No registrada',
            'NA' => 'No aplica',
            default => trim(($historia->edad_valor ?? '').' '.$historia->edad_unidad),
        };
    }
}
