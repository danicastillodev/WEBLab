<?php

namespace Tests\Feature;

use App\Models\Rol;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * La migración que deja el permiso de imprimir historias clínicas sólo en
 * Recepción (los administradores siempre pueden imprimir).
 */
class ImprimirHistoriasSoloRecepcionTest extends TestCase
{
    use RefreshDatabase;

    private const PERMISO = 'historias-clinicas.imprimir_resultado';

    public function test_deja_el_permiso_de_imprimir_solo_en_recepcion(): void
    {
        $recepcion = Rol::firstOrCreate(['nombre' => 'Recepción']);
        $recepcion->update(['permisos_granulares' => ['facturacion.agregar_facturas']]);
        $analisis = Rol::firstOrCreate(['nombre' => 'Análisis']);
        $analisis->update(['permisos_granulares' => [self::PERMISO, 'diagnosticos.agregar']]);

        $recepcionista = User::factory()->create(['rol_id' => $recepcion->id]);
        $analista = User::factory()->create(['rol_id' => $analisis->id]);
        $sinRol = User::factory()->create();
        $analista->permisosGranulares()->create(['clave' => self::PERMISO]);
        $sinRol->permisosGranulares()->create(['clave' => self::PERMISO]);

        (require database_path('migrations/2026_12_08_100000_imprimir_historias_solo_recepcion.php'))->up();

        $this->assertContains(self::PERMISO, $recepcion->fresh()->permisos_granulares);
        $this->assertContains('facturacion.agregar_facturas', $recepcion->fresh()->permisos_granulares);
        $this->assertSame(['diagnosticos.agregar'], $analisis->fresh()->permisos_granulares);

        $this->assertTrue($recepcionista->tienePermisoGranular(self::PERMISO));
        $this->assertFalse($analista->tienePermisoGranular(self::PERMISO));
        $this->assertFalse($sinRol->tienePermisoGranular(self::PERMISO));
        $this->assertTrue(User::factory()->create(['es_admin' => true])->tienePermisoGranular(self::PERMISO));
    }
}
