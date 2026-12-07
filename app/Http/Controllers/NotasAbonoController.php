<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\NotaAbono;
use App\Models\NotaPago;
use App\Models\ParametroOperacion;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Notas de abono: registran un pago recibido de un cliente (por ejemplo, una
 * transferencia que liquida varias notas de pago). Como en el sistema
 * anterior, sus conceptos son líneas de texto libre con importe.
 */
class NotasAbonoController extends Controller
{
    /**
     * Permisos granulares que dan acceso al listado: no hay uno específico
     * de "consultar", así que basta con cualquiera que opere sobre notas.
     */
    private const PERMISOS_LISTADO = [
        'facturacion.agregar_notas_abono',
        'facturacion.modificar_notas_abono',
        'facturacion.cancelar_nota_abono',
    ];

    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless(collect(self::PERMISOS_LISTADO)->contains(fn ($clave) => $user->tienePermisoGranular($clave)), 403);

        $filtros = [
            'buscar' => trim((string) $request->input('buscar', '')),
            'fecha_desde' => (string) $request->input('fecha_desde', ''),
            'fecha_hasta' => (string) $request->input('fecha_hasta', ''),
            'cancelada' => (string) $request->input('cancelada', ''),
        ];

        // El DatePickerInput envía las fechas como aaaa/mm/dd.
        $fechaDesde = str_replace('/', '-', $filtros['fecha_desde']);
        $fechaHasta = str_replace('/', '-', $filtros['fecha_hasta']);

        $notas = NotaAbono::with(['cliente:id,nombre,rfc', 'creadoPor:id,name'])
            ->when($filtros['buscar'] !== '', function ($query) use ($filtros) {
                $buscar = $filtros['buscar'];
                $query->where(fn ($q) => $q
                    ->where('folio', $buscar)
                    ->orWhereHas('cliente', fn ($c) => $c->where('nombre', 'like', "%{$buscar}%")->orWhere('rfc', 'like', "%{$buscar}%"))
                    ->orWhereHas('conceptos', fn ($c) => $c->where('descripcion', 'like', "%{$buscar}%")));
            })
            ->when($fechaDesde !== '', fn ($q) => $q->whereDate('fecha', '>=', $fechaDesde))
            ->when($fechaHasta !== '', fn ($q) => $q->whereDate('fecha', '<=', $fechaHasta))
            ->when(in_array($filtros['cancelada'], ['0', '1'], true), fn ($q) => $q->where('cancelada', $filtros['cancelada'] === '1'))
            ->orderByDesc('folio')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('NotasAbono/Index', [
            'notas' => $notas,
            'filtros' => $filtros,
            'puede' => [
                'crear' => $user->tienePermisoGranular('facturacion.agregar_notas_abono'),
                'cancelar' => $user->tienePermisoGranular('facturacion.cancelar_nota_abono'),
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        abort_unless($request->user()->tienePermisoGranular('facturacion.agregar_notas_abono'), 403);

        return Inertia::render('NotasAbono/Create', [
            'clientes' => Cliente::with(['estado:id,nombre', 'municipio:id,nombre'])->orderBy('nombre')->get(),
            'conceptos_opciones' => NotaAbono::CONCEPTOS,
            'tipos_pago' => NotaPago::TIPOS_PAGO,
            'iva_porcentaje' => ParametroOperacion::first()?->iva_porcentaje ?? 16,
            'fecha_hoy' => today()->format('Y/m/d'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        abort_unless($request->user()->tienePermisoGranular('facturacion.agregar_notas_abono'), 403);

        $validated = $request->validate([
            'fecha' => ['required', 'date'],
            'cliente_id' => ['required', 'integer', 'exists:clientes,id'],
            'concepto' => ['required', 'string', 'in:'.implode(',', NotaAbono::CONCEPTOS)],
            'tipo_pago' => ['required', 'string', 'in:'.implode(',', NotaPago::TIPOS_PAGO)],
            'observaciones' => ['nullable', 'string', 'max:1000'],
            'conceptos' => ['required', 'array', 'min:1'],
            'conceptos.*.descripcion' => ['nullable', 'string', 'max:1000'],
            'conceptos.*.importe' => ['nullable', 'numeric', 'min:0', 'max:9999999999'],
        ], [
            'conceptos.required' => 'La nota de abono debe tener al menos un concepto.',
        ]);

        $conceptos = $this->conceptosParaGuardar($validated['conceptos']);

        $notaAbono = DB::transaction(function () use ($validated, $conceptos) {
            $notaAbono = NotaAbono::create([
                'folio' => NotaAbono::siguienteFolio(),
                // El DatePickerInput envía las fechas como aaaa/mm/dd.
                'fecha' => str_replace('/', '-', $validated['fecha']),
                'cliente_id' => $validated['cliente_id'],
                'concepto' => $validated['concepto'],
                'tipo_pago' => $validated['tipo_pago'],
                'observaciones' => $validated['observaciones'] ?? null,
                ...$this->totales($conceptos),
            ]);

            $notaAbono->conceptos()->createMany($conceptos->all());

            return $notaAbono;
        });

        return redirect()->route('notas-abono.index')
            ->with('success', "Nota de abono folio {$notaAbono->folio} guardada.");
    }

    /**
     * Como en el sistema anterior (facturacionnotasabono.Cancelado), cancelar
     * no borra la nota: conserva su folio y queda el motivo.
     */
    public function cancelar(Request $request, NotaAbono $notaAbono): RedirectResponse
    {
        abort_unless($request->user()->tienePermisoGranular('facturacion.cancelar_nota_abono'), 403);

        $validated = $request->validate([
            'motivo_cancelacion' => ['required', 'string', 'max:1000'],
        ], [
            'motivo_cancelacion.required' => 'Escribe el motivo de la cancelación.',
        ]);

        if ($notaAbono->cancelada) {
            return redirect()->route('notas-abono.index')
                ->with('error', "La nota de abono folio {$notaAbono->folio} ya estaba cancelada.");
        }

        $notaAbono->update([
            'cancelada' => true,
            'motivo_cancelacion' => $validated['motivo_cancelacion'],
            'cancelada_at' => now(),
            'cancelada_por' => $request->user()->id,
        ]);

        return redirect()->route('notas-abono.index')
            ->with('success', "Nota de abono folio {$notaAbono->folio} cancelada.");
    }

    /**
     * Se descartan las líneas vacías. Una línea puede llevar importe 0: en el
     * sistema anterior así se anotaban las facturas, casos y referencia de la
     * transferencia que ampara el abono.
     *
     * @param  array<int, array{descripcion?: string|null, importe?: mixed}>  $filas
     * @return Collection<int, array{descripcion: string, importe: float}>
     *
     * @throws ValidationException
     */
    private function conceptosParaGuardar(array $filas): Collection
    {
        $conceptos = collect($filas)
            ->map(fn ($fila) => [
                'descripcion' => trim((string) ($fila['descripcion'] ?? '')),
                'importe' => round((float) ($fila['importe'] ?? 0), 2),
            ])
            ->filter(fn ($c) => $c['descripcion'] !== '' || $c['importe'] > 0)
            ->values();

        if ($conceptos->contains(fn ($c) => $c['descripcion'] === '')) {
            throw ValidationException::withMessages([
                'conceptos' => 'Cada concepto con importe debe llevar una descripción.',
            ]);
        }

        if ($conceptos->sum('importe') <= 0) {
            throw ValidationException::withMessages([
                'conceptos' => 'El importe total de la nota de abono debe ser mayor a cero.',
            ]);
        }

        return $conceptos;
    }

    /**
     * El IVA se toma del porcentaje vigente en Parámetros de Operación, igual
     * que en las notas de pago.
     *
     * @param  Collection<int, array{descripcion: string, importe: float}>  $conceptos
     * @return array<string, float>
     */
    private function totales(Collection $conceptos): array
    {
        $ivaPorcentaje = (float) (ParametroOperacion::first()?->iva_porcentaje ?? 16);
        $subtotal = round((float) $conceptos->sum('importe'), 2);
        $ivaMonto = round($subtotal * $ivaPorcentaje / 100, 2);

        return [
            'subtotal' => $subtotal,
            'iva_porcentaje' => $ivaPorcentaje,
            'iva_monto' => $ivaMonto,
            'total' => round($subtotal + $ivaMonto, 2),
        ];
    }
}
