<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Estado;
use App\Models\Municipio;
use App\Models\NotaAbono;
use App\Models\ParametroOperacion;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class NotasAbonoTest extends TestCase
{
    use RefreshDatabase;

    private function usuarioCon(string ...$claves): User
    {
        $user = User::factory()->create(['es_admin' => false]);
        foreach ($claves as $clave) {
            $user->permisosGranulares()->create(['clave' => $clave]);
        }

        return $user;
    }

    private function cliente(): Cliente
    {
        $estado = Estado::where('clave', 'JAL')->firstOrFail();
        $municipio = Municipio::firstOrCreate(['nombre' => 'Guadalajara', 'estado_id' => $estado->id]);

        return Cliente::create([
            'nombre' => 'Agropecuaria del Bajío SA de CV',
            'rfc' => 'ABA010101AAA',
            'telefono' => '3312345678',
            'calle' => 'Av. Vallarta', 'numero_exterior' => '100', 'colonia' => 'Americana',
            'codigo_postal' => '44160', 'estado_id' => $estado->id, 'municipio_id' => $municipio->id,
        ]);
    }

    private function datosNota(Cliente $cliente, array $extra = []): array
    {
        return $extra + [
            'fecha' => '2026/11/20',
            'cliente_id' => $cliente->id,
            'concepto' => 'Servicios de diagnóstico',
            'tipo_pago' => 'Depósito',
            'observaciones' => '',
            'conceptos' => [
                ['descripcion' => 'NOTAS DE PAGO: 33764, 33810.', 'importe' => '387.93'],
                ['descripcion' => 'CASOS: 3939, 4028.', 'importe' => ''],
                ['descripcion' => '', 'importe' => ''],
            ],
        ];
    }

    public function test_guarda_la_nota_con_folio_propio_iva_y_conceptos(): void
    {
        ParametroOperacion::create(['iva_porcentaje' => 16, 'proximo_folio' => 500]);
        $cliente = $this->cliente();
        $user = $this->usuarioCon('facturacion.agregar_notas_abono');

        $this->actingAs($user)->post(route('notas-abono.store'), $this->datosNota($cliente))
            ->assertRedirect(route('notas-abono.index'))
            ->assertSessionHas('success');
        $this->actingAs($user)->post(route('notas-abono.store'), $this->datosNota($cliente))
            ->assertRedirect(route('notas-abono.index'));

        $nota = NotaAbono::with('conceptos')->orderBy('folio')->first();
        // Serie independiente del folio de notas de pago.
        $this->assertSame(1, (int) $nota->folio);
        $this->assertSame(2, (int) NotaAbono::max('folio'));
        $this->assertSame('2026-11-20', $nota->fecha->format('Y-m-d'));
        $this->assertSame('387.93', $nota->subtotal);
        $this->assertSame('62.07', $nota->iva_monto);
        $this->assertSame('450.00', $nota->total);
        $this->assertSame($user->id, $nota->created_by);
        // La línea vacía se descarta; la de importe 0 se conserva.
        $this->assertCount(2, $nota->conceptos);
        $this->assertSame('0.00', $nota->conceptos[1]->importe);
    }

    public function test_rechaza_una_nota_sin_importe(): void
    {
        $cliente = $this->cliente();
        $user = $this->usuarioCon('facturacion.agregar_notas_abono');

        $this->actingAs($user)->post(route('notas-abono.store'), $this->datosNota($cliente, [
            'conceptos' => [['descripcion' => 'CASOS: 1, 2.', 'importe' => '0']],
        ]))->assertSessionHasErrors('conceptos');

        $this->assertSame(0, NotaAbono::count());
    }

    public function test_requiere_permiso_para_crear_y_listar(): void
    {
        $user = $this->usuarioCon();

        $this->actingAs($user)->get(route('notas-abono.create'))->assertForbidden();
        $this->actingAs($user)->get(route('notas-abono.index'))->assertForbidden();
        $this->actingAs($user)->post(route('notas-abono.store'), $this->datosNota($this->cliente()))->assertForbidden();
    }

    public function test_listado_filtra_y_expone_permisos(): void
    {
        $cliente = $this->cliente();
        $base = ['cliente_id' => $cliente->id, 'concepto' => 'Laboratorio', 'tipo_pago' => 'Cheque'];
        NotaAbono::create($base + ['folio' => 1, 'fecha' => '2026-11-01', 'total' => 100]);
        NotaAbono::create($base + ['folio' => 2, 'fecha' => '2026-11-15', 'total' => 200, 'cancelada' => true]);

        $user = $this->usuarioCon('facturacion.cancelar_nota_abono');

        $this->actingAs($user)->get(route('notas-abono.index', ['cancelada' => '0']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('NotasAbono/Index')
                ->has('notas.data', 1)
                ->where('notas.data.0.folio', 1)
                ->where('puede.crear', false)
                ->where('puede.cancelar', true));

        $this->actingAs($user)->get(route('notas-abono.index', ['fecha_desde' => '2026/11/10']))
            ->assertInertia(fn (Assert $page) => $page->has('notas.data', 1)->where('notas.data.0.folio', 2));
    }

    public function test_cancelar_conserva_la_nota_con_motivo(): void
    {
        $nota = NotaAbono::create([
            'folio' => 7, 'fecha' => '2026-11-01', 'cliente_id' => $this->cliente()->id,
            'concepto' => 'Laboratorio', 'tipo_pago' => 'Cheque', 'total' => 100,
        ]);
        $user = $this->usuarioCon('facturacion.cancelar_nota_abono');

        $this->actingAs($user)->patch(route('notas-abono.cancelar', $nota), ['motivo_cancelacion' => ''])
            ->assertSessionHasErrors('motivo_cancelacion');

        $this->actingAs($user)->patch(route('notas-abono.cancelar', $nota), ['motivo_cancelacion' => 'Pago duplicado'])
            ->assertRedirect(route('notas-abono.index'));

        $nota->refresh();
        $this->assertTrue($nota->cancelada);
        $this->assertSame('Pago duplicado', $nota->motivo_cancelacion);
        $this->assertSame($user->id, $nota->cancelada_por);
    }

    public function test_no_se_elimina_un_cliente_con_notas_de_abono(): void
    {
        $cliente = $this->cliente();
        NotaAbono::create([
            'folio' => 1, 'fecha' => '2026-11-01', 'cliente_id' => $cliente->id,
            'concepto' => 'Laboratorio', 'tipo_pago' => 'Cheque', 'total' => 100,
        ]);

        $this->actingAs(User::factory()->create(['es_admin' => true]))
            ->delete(route('clientes.destroy', $cliente))
            ->assertSessionHas('error');

        $this->assertModelExists($cliente);
    }
}
