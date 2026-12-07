<?php

namespace Tests\Feature;

use App\Models\Area;
use App\Models\Cliente;
use App\Models\Direccion;
use App\Models\Especie;
use App\Models\Estado;
use App\Models\HistoriaClinica;
use App\Models\Municipio;
use App\Models\NotaAbono;
use App\Models\NotaPago;
use App\Models\Propietario;
use App\Models\Raza;
use App\Models\Servicio;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ReporteMovimientosNotasPagoTest extends TestCase
{
    use RefreshDatabase;

    private const PERMISO = 'reportes.estados_movimientos_facturacion';

    private int $rfcConsecutivo = 0;

    private function usuarioCon(string ...$claves): User
    {
        $user = User::factory()->create(['es_admin' => false]);
        foreach ($claves as $clave) {
            $user->permisosGranulares()->create(['clave' => $clave]);
        }

        return $user;
    }

    private function cliente(string $nombre): Cliente
    {
        $estado = Estado::where('clave', 'JAL')->firstOrFail();
        $municipio = Municipio::firstOrCreate(['nombre' => 'Guadalajara', 'estado_id' => $estado->id]);

        return Cliente::create([
            'nombre' => $nombre,
            'rfc' => 'ABA010101'.str_pad((string) ++$this->rfcConsecutivo, 3, '0', STR_PAD_LEFT),
            'telefono' => '3312345678',
            'calle' => 'Av. Vallarta', 'numero_exterior' => '100', 'colonia' => 'Americana',
            'codigo_postal' => '44160', 'estado_id' => $estado->id, 'municipio_id' => $municipio->id,
        ]);
    }

    /** Nota de pago con un concepto de la especie dada, capturada en $momento. */
    private function notaPago(Cliente $cliente, string $especie, string $momento, bool $pagada, array $extra = []): NotaPago
    {
        $estado = Estado::where('clave', 'JAL')->firstOrFail();
        $municipio = Municipio::firstOrCreate(['nombre' => 'Guadalajara', 'estado_id' => $estado->id]);
        $propietario = Propietario::create(['nombre' => 'Juan', 'apellidos' => 'Pérez', 'telefono' => '3311223344']);
        $direccion = Direccion::create([
            'propietario_id' => $propietario->id,
            'calle' => 'Reforma', 'numero_exterior' => '2', 'colonia' => 'Centro',
            'municipio_id' => $municipio->id, 'estado_id' => $estado->id, 'codigo_postal' => '44780',
        ]);
        $especieModelo = Especie::firstOrCreate(['nombre' => $especie]);
        $raza = Raza::firstOrCreate(['nombre' => 'Criolla', 'especie_id' => $especieModelo->id]);
        $historia = HistoriaClinica::create([
            'propietario_id' => $propietario->id, 'direccion_id' => $direccion->id,
            'especie_id' => $especieModelo->id, 'raza_id' => $raza->id,
            'fecha_recepcion' => now(), 'edad_unidad' => 'NA',
        ]);
        $area = Area::firstOrCreate(['nombre' => 'Brucella']);
        $servicio = Servicio::create(['clave' => 'S'.$historia->id, 'descripcion' => 'BRUCELA TARJETA', 'area_id' => $area->id]);
        $muestra = $historia->muestras()->create(['servicio_id' => $servicio->id, 'cantidad' => 3]);

        Carbon::setTestNow($momento);
        $nota = NotaPago::create($extra + [
            'folio' => NotaPago::max('folio') + 1,
            'cliente_id' => $cliente->id,
            'concepto' => 'Laboratorios',
            'tipo_pago' => $pagada ? 'Efectivo' : 'Crédito',
            'pagada' => $pagada,
            'subtotal' => 41.37, 'iva_porcentaje' => 16, 'iva_monto' => 6.62, 'total' => 47.99,
        ]);
        Carbon::setTestNow();

        $nota->conceptos()->create([
            'muestra_id' => $muestra->id, 'historia_clinica_id' => $historia->id,
            'descripcion' => 'BRUCELA TARJETA', 'cantidad' => 3, 'precio_unitario' => 13.79, 'importe' => 41.37,
        ]);

        return $nota;
    }

    private function filtros(array $extra = []): array
    {
        return $extra + ['fecha_desde' => '2026/11/20', 'fecha_hasta' => '2026/11/20'];
    }

    public function test_requiere_el_permiso_granular_del_reporte(): void
    {
        $user = $this->usuarioCon('facturacion.agregar_facturas');

        $this->actingAs($user)->get(route('reportes.movimientos-notas-pago'))->assertForbidden();
        $this->actingAs($user)->get(route('reportes.movimientos-notas-pago.reporte', $this->filtros()))->assertForbidden();
    }

    public function test_muestra_los_filtros(): void
    {
        $this->cliente('Comité Estatal');

        $this->actingAs($this->usuarioCon(self::PERMISO))
            ->get(route('reportes.movimientos-notas-pago'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Reportes/MovimientosNotasPago')
                ->has('clientes', 1)
                ->where('conceptos.notas_pago', NotaPago::CONCEPTOS)
                ->where('conceptos.notas_abono', NotaAbono::CONCEPTOS));
    }

    public function test_lista_cargos_abonos_y_calcula_el_saldo_del_periodo(): void
    {
        $publico = $this->cliente('Público en general');
        $comite = $this->cliente('Comité Estatal');

        $pagada = $this->notaPago($publico, 'Bovino', '2026-11-20 08:48:00', true);
        $this->notaPago($comite, 'Bovino', '2026-11-20 09:52:00', false);
        // Fuera del rango y cancelada: no aparecen.
        $this->notaPago($comite, 'Bovino', '2026-11-21 09:00:00', false);
        $this->notaPago($comite, 'Bovino', '2026-11-20 10:00:00', false, ['cancelada' => true]);

        Carbon::setTestNow('2026-11-20 13:05:00');
        NotaAbono::create([
            'folio' => 1, 'fecha' => '2026-11-20', 'cliente_id' => $comite->id,
            'concepto' => 'Laboratorio', 'tipo_pago' => 'Depósito',
            'subtotal' => 100, 'iva_porcentaje' => 16, 'iva_monto' => 16, 'total' => 116,
        ])->conceptos()->create(['descripcion' => 'NOTAS DE PAGO: 1', 'importe' => 100]);
        Carbon::setTestNow();

        $this->actingAs($this->usuarioCon(self::PERMISO))
            ->get(route('reportes.movimientos-notas-pago.reporte', $this->filtros()))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Reportes/MovimientosNotasPagoReporte')
                ->has('movimientos', 3)
                ->where('movimientos.0.folio', $pagada->folio)
                ->where('movimientos.0.fecha', '2026-11-20 08:48 a. m.')
                ->where('movimientos.0.cargo', 47.99)
                ->where('movimientos.0.abono', -47.99)
                ->where('movimientos.0.conceptos.0.descripcion', 'BRUCELA TARJETA, CASO: '.HistoriaClinica::first()->numero_caso)
                ->where('movimientos.0.conceptos.0.especie', 'Bovino')
                ->where('movimientos.0.conceptos.0.area', 'Brucella')
                ->where('movimientos.0.conceptos.0.iva', 6.62)
                ->where('movimientos.0.conceptos.0.importe', 47.99)
                ->where('movimientos.1.abono', null)
                ->where('movimientos.2.documento', 'NOTA DE ABONO')
                ->where('movimientos.2.fecha', '2026-11-20 01:05 p. m.')
                ->where('movimientos.2.abono', -116)
                ->where('totales.cargos.subtotal', 82.74)
                ->where('totales.cargos.iva', 13.24)
                ->where('totales.cargos.total', 95.98)
                ->where('totales.abonos.total', -163.99)
                ->where('totales.saldo', -68.01)
                ->where('encabezado.desde', '20/11/2026')
                ->where('encabezado.documentos', 'Todos')
                ->where('encabezado.especie', 'TODAS'));
    }

    public function test_filtra_por_tipo_de_documento_cliente_concepto_y_especie(): void
    {
        $publico = $this->cliente('Público en general');
        $comite = $this->cliente('Comité Estatal');

        $this->notaPago($publico, 'Bovino', '2026-11-20 08:00:00', true);
        $this->notaPago($comite, 'Caprino', '2026-11-20 09:00:00', false);
        $this->notaPago($comite, 'Bovino', '2026-11-20 10:00:00', false, ['concepto' => 'Consulta']);
        NotaAbono::create([
            'folio' => 1, 'fecha' => '2026-11-20', 'cliente_id' => $comite->id,
            'concepto' => 'Laboratorio', 'tipo_pago' => 'Depósito',
            'subtotal' => 100, 'iva_porcentaje' => 16, 'iva_monto' => 16, 'total' => 116,
        ]);

        $user = $this->usuarioCon(self::PERMISO);
        $reporte = fn (array $filtros) => $this->actingAs($user)
            ->get(route('reportes.movimientos-notas-pago.reporte', $this->filtros($filtros)))
            ->assertOk();

        $reporte(['tipo' => 'notas_abono'])
            ->assertInertia(fn (Assert $page) => $page->has('movimientos', 1)->where('movimientos.0.documento', 'NOTA DE ABONO'));
        $reporte(['tipo' => 'notas_pago'])
            ->assertInertia(fn (Assert $page) => $page->has('movimientos', 3));
        $reporte(['cliente_id' => $comite->id])
            ->assertInertia(fn (Assert $page) => $page->has('movimientos', 3));
        $reporte(['concepto' => 'Consulta'])
            ->assertInertia(fn (Assert $page) => $page->has('movimientos', 1)->where('movimientos.0.concepto', 'Consulta'));
        // Con una especie, las notas de abono quedan fuera.
        $reporte(['especie_id' => Especie::where('nombre', 'Caprino')->value('id')])
            ->assertInertia(fn (Assert $page) => $page->has('movimientos', 1)
                ->where('movimientos.0.conceptos.0.especie', 'Caprino')
                ->where('encabezado.especie', 'Caprino'));
    }

    public function test_exige_un_rango_de_fechas_valido(): void
    {
        $this->actingAs($this->usuarioCon(self::PERMISO))
            ->get(route('reportes.movimientos-notas-pago.reporte', ['fecha_desde' => '2026/11/21', 'fecha_hasta' => '2026/11/20']))
            ->assertSessionHasErrors('fecha_hasta');
    }
}
