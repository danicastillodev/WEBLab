<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\DatosGeneral;
use App\Models\Especie;
use App\Models\NotaAbono;
use App\Models\NotaPago;
use App\Models\ParametroOperacion;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Reporte de movimientos de notas de pago (el "reporte de movimientos de
 * caja" del sistema anterior): cada nota de pago es un cargo, y su pago o
 * una nota de abono son abonos. Al final se resume el saldo del periodo.
 */
class ReporteMovimientosNotasPagoController extends Controller
{
    private const PERMISO = 'reportes.estados_movimientos_facturacion';

    public const TIPO_TODOS = 'todos';

    public const TIPO_NOTAS_PAGO = 'notas_pago';

    public const TIPO_NOTAS_ABONO = 'notas_abono';

    public function filtros(Request $request): Response
    {
        abort_unless($request->user()->tienePermisoGranular(self::PERMISO), 403);

        return Inertia::render('Reportes/MovimientosNotasPago', [
            'clientes' => Cliente::orderBy('nombre')->get(['id', 'nombre', 'rfc']),
            'especies' => Especie::orderBy('nombre')->get(['id', 'nombre']),
            'conceptos' => [
                self::TIPO_NOTAS_PAGO => NotaPago::CONCEPTOS,
                self::TIPO_NOTAS_ABONO => NotaAbono::CONCEPTOS,
            ],
        ]);
    }

    public function reporte(Request $request): Response
    {
        abort_unless($request->user()->tienePermisoGranular(self::PERMISO), 403);

        // El DatePickerInput envía las fechas como aaaa/mm/dd.
        $request->merge([
            'fecha_desde' => str_replace('/', '-', (string) $request->input('fecha_desde')),
            'fecha_hasta' => str_replace('/', '-', (string) $request->input('fecha_hasta')),
        ]);

        $filtros = $request->validate([
            'fecha_desde' => ['required', 'date'],
            'fecha_hasta' => ['required', 'date', 'after_or_equal:fecha_desde'],
            'tipo' => ['nullable', 'in:'.implode(',', [self::TIPO_TODOS, self::TIPO_NOTAS_PAGO, self::TIPO_NOTAS_ABONO])],
            'cliente_id' => ['nullable', 'integer', 'exists:clientes,id'],
            'concepto' => ['nullable', 'string', 'max:255'],
            'especie_id' => ['nullable', 'integer', 'exists:especies,id'],
        ]);

        $tipo = $filtros['tipo'] ?? self::TIPO_TODOS;
        $desde = Carbon::parse($filtros['fecha_desde'])->startOfDay();
        $hasta = Carbon::parse($filtros['fecha_hasta'])->endOfDay();
        $clienteId = $filtros['cliente_id'] ?? null;
        $concepto = $filtros['concepto'] ?? null;
        $especieId = $filtros['especie_id'] ?? null;
        $ivaPorcentaje = (float) (ParametroOperacion::first()?->iva_porcentaje ?? 16);

        $movimientos = collect();

        if ($tipo !== self::TIPO_NOTAS_ABONO) {
            $movimientos = $movimientos->concat(
                $this->notasPago($desde, $hasta, $clienteId, $concepto, $especieId)
            );
        }

        // Las notas de abono no se ligan a ninguna especie: al filtrar por
        // una especie en particular quedan fuera.
        if ($tipo !== self::TIPO_NOTAS_PAGO && ! $especieId) {
            $movimientos = $movimientos->concat(
                $this->notasAbono($desde, $hasta, $clienteId, $concepto, $ivaPorcentaje)
            );
        }

        $movimientos = $movimientos->sortBy([['orden', 'asc'], ['folio', 'asc']])->values();

        // Los abonos (pagos y notas de abono) se resumen por su total, sin
        // desglosar IVA, como en el reporte del sistema anterior.
        $cargos = [
            'subtotal' => round($movimientos->sum('subtotal_cargo'), 2),
            'iva' => round($movimientos->sum('iva_cargo'), 2),
            'total' => round($movimientos->sum('cargo'), 2),
        ];
        $abonos = round($movimientos->sum('abono'), 2);

        return Inertia::render('Reportes/MovimientosNotasPagoReporte', [
            'movimientos' => $movimientos->map(fn ($m) => collect($m)->except(['orden', 'subtotal_cargo', 'iva_cargo'])),
            'totales' => [
                'cargos' => $cargos,
                'abonos' => ['subtotal' => $abonos, 'iva' => 0, 'total' => $abonos],
                'saldo' => round($cargos['total'] + $abonos, 2),
            ],
            'encabezado' => [
                'desde' => $desde->format('d/m/Y'),
                'hasta' => $hasta->format('d/m/Y'),
                'documentos' => match ($tipo) {
                    self::TIPO_NOTAS_PAGO => 'Notas de pago',
                    self::TIPO_NOTAS_ABONO => 'Notas de abono',
                    default => 'Todos',
                },
                'especie' => $especieId ? Especie::find($especieId)?->nombre : 'TODAS',
                'cliente' => $clienteId ? Cliente::find($clienteId)?->nombre : null,
                'concepto' => $concepto,
            ],
            'filtros' => $request->only(['fecha_desde', 'fecha_hasta', 'tipo', 'cliente_id', 'concepto', 'especie_id']),
            'datosGenerales' => DatosGeneral::with(['municipio:id,nombre', 'estado:id,nombre'])->first(),
            'fechaImpresion' => now()->format('d/m/Y'),
        ]);
    }

    private function notasPago(Carbon $desde, Carbon $hasta, ?int $clienteId, ?string $concepto, ?int $especieId): Collection
    {
        return NotaPago::query()
            ->with([
                'cliente:id,nombre,rfc',
                'conceptos' => fn ($q) => $q->orderBy('id'),
                'conceptos.historiaClinica:id,numero_caso,especie_id',
                'conceptos.historiaClinica.especie:id,nombre',
                'conceptos.muestra:id,servicio_id',
                'conceptos.muestra.servicio:id,area_id',
                'conceptos.muestra.servicio.area:id,nombre',
                'conceptos.producto:id,servicio_id',
                'conceptos.producto.servicio:id,area_id',
                'conceptos.producto.servicio.area:id,nombre',
            ])
            ->where('cancelada', false)
            ->whereBetween('created_at', [$desde, $hasta])
            ->when($clienteId, fn ($q) => $q->where('cliente_id', $clienteId))
            ->when($concepto, fn ($q) => $q->where('concepto', $concepto))
            ->when($especieId, fn ($q) => $q->whereHas(
                'conceptos.historiaClinica',
                fn ($h) => $h->where('especie_id', $especieId)
            ))
            ->get()
            ->map(function (NotaPago $nota) {
                $total = (float) $nota->total;
                $iva = (float) $nota->iva_porcentaje;

                return [
                    'clave' => 'pago-'.$nota->id,
                    'documento' => 'NOTA DE PAGO',
                    'folio' => $nota->folio,
                    'orden' => $nota->created_at->format('Y-m-d H:i:s'),
                    'fecha' => $this->fechaHora($nota->created_at),
                    'cliente' => $nota->cliente?->nombre,
                    'rfc' => $nota->cliente?->rfc,
                    'concepto' => $nota->concepto,
                    'subtotal' => (float) $nota->subtotal,
                    'iva' => (float) $nota->iva_monto,
                    'importe' => $total,
                    'cargo' => $total,
                    'subtotal_cargo' => (float) $nota->subtotal,
                    'iva_cargo' => (float) $nota->iva_monto,
                    // Una nota pagada se abona en el momento; a crédito queda
                    // como saldo pendiente.
                    'abono' => $nota->pagada ? -$total : null,
                    'conceptos' => $nota->conceptos->map(function ($c) use ($iva) {
                        $importe = (float) $c->importe;
                        $ivaConcepto = round($importe * $iva / 100, 2);
                        $caso = $c->historiaClinica?->numero_caso;
                        $area = $c->muestra?->servicio?->area ?? $c->producto?->servicio?->area;

                        return [
                            'cantidad' => (float) $c->cantidad,
                            'descripcion' => $c->descripcion.($caso ? ', CASO: '.$caso : ''),
                            'especie' => $c->historiaClinica?->especie?->nombre,
                            'area' => $area?->nombre,
                            'precio_unitario' => (float) $c->precio_unitario,
                            'iva' => $ivaConcepto,
                            'importe' => round($importe + $ivaConcepto, 2),
                        ];
                    })->values(),
                ];
            });
    }

    private function notasAbono(Carbon $desde, Carbon $hasta, ?int $clienteId, ?string $concepto, float $ivaPorcentaje): Collection
    {
        return NotaAbono::query()
            ->with(['cliente:id,nombre,rfc', 'conceptos' => fn ($q) => $q->orderBy('id')])
            ->where('cancelada', false)
            ->whereBetween('fecha', [$desde->toDateString(), $hasta->toDateString()])
            ->when($clienteId, fn ($q) => $q->where('cliente_id', $clienteId))
            ->when($concepto, fn ($q) => $q->where('concepto', $concepto))
            ->get()
            ->map(function (NotaAbono $nota) use ($ivaPorcentaje) {
                $iva = (float) ($nota->iva_porcentaje ?? $ivaPorcentaje);
                // La nota sólo guarda el día; la hora se toma de su captura.
                $momento = Carbon::parse($nota->fecha->toDateString().' '.$nota->created_at->format('H:i:s'));

                return [
                    'clave' => 'abono-'.$nota->id,
                    'documento' => 'NOTA DE ABONO',
                    'folio' => $nota->folio,
                    'orden' => $momento->format('Y-m-d H:i:s'),
                    'fecha' => $this->fechaHora($momento),
                    'cliente' => $nota->cliente?->nombre,
                    'rfc' => $nota->cliente?->rfc,
                    'concepto' => $nota->concepto,
                    'subtotal' => (float) $nota->subtotal,
                    'iva' => (float) $nota->iva_monto,
                    'importe' => (float) $nota->total,
                    'cargo' => null,
                    'subtotal_cargo' => 0,
                    'iva_cargo' => 0,
                    'abono' => -(float) $nota->total,
                    'conceptos' => $nota->conceptos->map(function ($c) use ($iva) {
                        $importe = (float) $c->importe;
                        $ivaConcepto = round($importe * $iva / 100, 2);

                        return [
                            'cantidad' => null,
                            'descripcion' => $c->descripcion,
                            'especie' => null,
                            'area' => null,
                            'precio_unitario' => $importe,
                            'iva' => $ivaConcepto,
                            'importe' => round($importe + $ivaConcepto, 2),
                        ];
                    })->values(),
                ];
            });
    }

    /** "2026-11-20 08:48 a. m.", como en el reporte del sistema anterior. */
    private function fechaHora(Carbon $momento): string
    {
        return $momento->format('Y-m-d h:i').' '.($momento->format('A') === 'AM' ? 'a. m.' : 'p. m.');
    }
}
