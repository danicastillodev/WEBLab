<?php

namespace Tests\Feature;

use App\Diagnosticos\Bloques\InformacionAdicional;
use App\Diagnosticos\Bloques\Observaciones;
use App\Diagnosticos\PerfilDiagnostico;
use App\Models\Area;
use App\Models\Diagnostico;
use App\Models\Direccion;
use App\Models\Especie;
use App\Models\Estado;
use App\Models\HistoriaClinica;
use App\Models\Muestra;
use App\Models\Municipio;
use App\Models\Propietario;
use App\Models\Raza;
use App\Models\Servicio;
use App\Models\TipoMuestra;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Captura de un diagnóstico desde el listado: guardar (en proceso), emitir y
 * cancelar, con sus validaciones y permisos.
 */
class DiagnosticoCapturaTest extends TestCase
{
    use RefreshDatabase;

    private Area $area;

    protected function setUp(): void
    {
        parent::setUp();
        $this->area = Area::create(['nombre' => 'Serología']);
    }

    private function analisis(?Area $area = null, int $cantidad = 5, string $descripcion = 'Brucella Tarjeta'): Muestra
    {
        $propietario = Propietario::create(['nombre' => 'Ana', 'apellidos' => 'Pérez']);
        $estado = Estado::where('clave', 'JAL')->firstOrFail();
        $municipio = Municipio::firstOrCreate(['nombre' => 'Guadalajara', 'estado_id' => $estado->id]);
        $direccion = Direccion::create([
            'propietario_id' => $propietario->id, 'calle' => 'Av. Central',
            'numero_exterior' => '10', 'colonia' => 'Centro',
            'municipio_id' => $municipio->id, 'estado_id' => $estado->id,
            'codigo_postal' => '44100',
        ]);
        $especie = Especie::firstOrCreate(['nombre' => 'Caprino']);
        $raza = Raza::firstOrCreate(['nombre' => 'Saanen', 'especie_id' => $especie->id]);
        $servicio = Servicio::create([
            'clave' => strtoupper(substr(md5(microtime()), 0, 8)),
            'siglas' => 'BRT',
            'descripcion' => $descripcion,
            'area_id' => ($area ?? $this->area)->id,
        ]);
        $historia = HistoriaClinica::create([
            'propietario_id' => $propietario->id,
            'direccion_id' => $direccion->id,
            'especie_id' => $especie->id,
            'raza_id' => $raza->id,
            'fecha_recepcion' => '2026-09-23',
            'fecha_muestra' => '2026-09-22',
            'edad_unidad' => 'NA',
        ]);
        $tipo = TipoMuestra::firstOrCreate(['nombre' => 'SUERO SANGUINEO']);

        return $historia->muestras()->create([
            'servicio_id' => $servicio->id,
            'tipo_muestra_id' => $tipo->id,
            'cantidad' => $cantidad,
        ]);
    }

    /** @param  list<string>  $permisos */
    private function analista(array $permisos = ['diagnosticos.agregar', 'diagnosticos.modificar', 'diagnosticos.emitir', 'diagnosticos.cancelar']): User
    {
        $user = User::factory()->create(['es_admin' => false]);
        foreach ($permisos as $clave) {
            $user->permisosGranulares()->create(['clave' => $clave]);
        }
        $user->areas()->attach($this->area->id);

        return $user;
    }

    /** @return array<string, mixed> */
    private function datos(array $cambios = []): array
    {
        return array_merge([
            'accion' => 'guardar',
            'fecha_realizacion' => '2026/10/28',
            'muestras' => [
                ['cantidad' => 3, 'identificacion' => 'SUERO SANGUINEO', 'resultado' => 'negativo', 'aretes' => 'A-1, A-2, A-3'],
                ['cantidad' => 2, 'identificacion' => 'SUERO SANGUINEO', 'resultado' => 'positivo', 'aretes' => ''],
            ],
            'resultado' => '<p>Sin <b>hallazgos</b></p>',
        ], $cambios);
    }

    public function test_muestra_los_datos_fijos_de_la_historia(): void
    {
        $muestra = $this->analisis();

        $props = $this->actingAs($this->analista())
            ->get(route('diagnosticos.edit', $muestra))
            ->assertOk()
            ->viewData('page')['props'];

        $this->assertSame('Diagnosticos/Captura', $this->actingAs($this->analista())->get(route('diagnosticos.edit', $muestra))->viewData('page')['component']);
        $this->assertSame('Caprino', $props['analisis']['historia_clinica']['especie']['nombre']);
        $this->assertSame('SUERO SANGUINEO', $props['analisis']['tipo_muestra']['nombre']);
        $this->assertArrayHasKey('notas_adicionales', $props['analisis']['historia_clinica']);
        // La tabla de muestras se desglosa con los tipos de muestra del análisis.
        $this->assertArrayHasKey('tipos_muestra', $props['analisis']);
        $this->assertNull($props['diagnostico']);
        $this->assertSame(['guardar' => true, 'emitir' => true, 'cancelar' => true, 'cancelarEmision' => false, 'archivos' => false], $props['permisos']);
    }

    public function test_guardar_deja_el_analisis_en_proceso(): void
    {
        $muestra = $this->analisis();
        $user = $this->analista();

        $this->actingAs($user)
            ->put(route('diagnosticos.guardar', $muestra), $this->datos())
            ->assertRedirect(route('diagnosticos.edit', $muestra))
            ->assertSessionHasNoErrors();

        $diagnostico = $muestra->fresh()->diagnostico;
        $this->assertSame(Diagnostico::ESTADO_EN_PROCESO, $diagnostico->estado);
        $this->assertSame('2026-10-28', substr($diagnostico->fecha_realizacion, 0, 10));
        $this->assertNull($diagnostico->fecha_emision);
        $this->assertNull($diagnostico->emitido_por);
        $this->assertSame($user->id, $diagnostico->created_by);
        $this->assertSame([3, 2], $diagnostico->muestras->pluck('cantidad')->all());
        $this->assertSame('<p>Sin <b>hallazgos</b></p>', $diagnostico->resultado);
    }

    public function test_guardar_otra_vez_reemplaza_las_muestras(): void
    {
        $muestra = $this->analisis();
        $user = $this->analista();
        $this->actingAs($user)->put(route('diagnosticos.guardar', $muestra), $this->datos());

        $this->actingAs($user)->put(route('diagnosticos.guardar', $muestra), $this->datos([
            'muestras' => [['cantidad' => 1, 'identificacion' => 'SUERO', 'resultado' => 'sospechoso', 'aretes' => '']],
        ]))->assertSessionHasNoErrors();

        $this->assertSame(['sospechoso'], $muestra->fresh()->diagnostico->muestras->pluck('resultado')->all());
    }

    public function test_emitir_deja_el_analisis_emitido(): void
    {
        $muestra = $this->analisis();
        $user = $this->analista();

        $this->actingAs($user)
            ->put(route('diagnosticos.guardar', $muestra), $this->datos(['accion' => 'emitir']))
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('diagnosticos.index'));

        $diagnostico = $muestra->fresh()->diagnostico;
        $this->assertSame(Diagnostico::ESTADO_EMITIDO, $diagnostico->estado);
        $this->assertNotNull($diagnostico->fecha_emision);
        // Quien emite firma como analista en la hoja de resultados.
        $this->assertSame($user->id, $diagnostico->emitido_por);
    }

    public function test_no_se_emite_sin_muestras(): void
    {
        $muestra = $this->analisis();

        $this->actingAs($this->analista())
            ->put(route('diagnosticos.guardar', $muestra), $this->datos(['accion' => 'emitir', 'muestras' => []]))
            ->assertSessionHasErrors('muestras');

        $this->assertNull($muestra->fresh()->diagnostico);
    }

    public function test_cancelar_deja_el_analisis_cancelado_aunque_no_tenga_diagnostico(): void
    {
        $muestra = $this->analisis();

        $this->actingAs($this->analista())
            ->patch(route('diagnosticos.cancelar', $muestra))
            ->assertRedirect(route('diagnosticos.index'));

        $this->assertSame(Diagnostico::ESTADO_CANCELADO, $muestra->fresh()->diagnostico->estado);

        // Ya cancelado, no se puede volver a guardar.
        $this->actingAs($this->analista())
            ->put(route('diagnosticos.guardar', $muestra), $this->datos())
            ->assertForbidden();
    }

    public function test_la_fecha_de_realizacion_no_puede_ser_anterior_a_la_de_toma(): void
    {
        $muestra = $this->analisis();

        $this->actingAs($this->analista())
            ->put(route('diagnosticos.guardar', $muestra), $this->datos(['fecha_realizacion' => '2026/09/21']))
            ->assertSessionHasErrors('fecha_realizacion');

        $this->actingAs($this->analista())
            ->put(route('diagnosticos.guardar', $muestra), $this->datos(['fecha_realizacion' => '2026/09/22']))
            ->assertSessionHasNoErrors();
    }

    public function test_no_se_capturan_mas_muestras_de_las_que_trae_la_historia(): void
    {
        $muestra = $this->analisis(cantidad: 4);

        $this->actingAs($this->analista())
            ->put(route('diagnosticos.guardar', $muestra), $this->datos())
            ->assertSessionHasErrors('muestras');

        $this->assertNull($muestra->fresh()->diagnostico);
    }

    public function test_el_resultado_por_muestra_debe_ser_negativo_positivo_o_sospechoso(): void
    {
        $muestra = $this->analisis();

        $this->actingAs($this->analista())
            ->put(route('diagnosticos.guardar', $muestra), $this->datos([
                'muestras' => [['cantidad' => 1, 'identificacion' => 'SUERO', 'resultado' => 'dudoso', 'aretes' => '']],
            ]))
            ->assertSessionHasErrors('muestras.0.resultado');
    }

    public function test_el_resultado_admite_hasta_16000_caracteres_sin_contar_el_formato(): void
    {
        $muestra = $this->analisis();
        $user = $this->analista();

        $this->actingAs($user)
            ->put(route('diagnosticos.guardar', $muestra), $this->datos(['resultado' => '<b>'.str_repeat('á', 8000).'</b><br>'.str_repeat('a', 8000)]))
            ->assertSessionHasNoErrors();

        $this->actingAs($user)
            ->put(route('diagnosticos.guardar', $muestra), $this->datos(['resultado' => str_repeat('a', 16001)]))
            ->assertSessionHasErrors('resultado');
    }

    public function test_el_resultado_se_limpia_de_etiquetas_y_atributos_peligrosos(): void
    {
        $muestra = $this->analisis();

        $this->actingAs($this->analista())->put(route('diagnosticos.guardar', $muestra), $this->datos([
            'resultado' => '<p onclick="x()" style="color:red">Hola <script>alert(1)</script><img src=x onerror=y><b class="c">ok</b></p>',
        ]));

        $this->assertSame('<p>Hola alert(1)<b>ok</b></p>', $muestra->fresh()->diagnostico->resultado);
    }

    public function test_cada_accion_requiere_su_permiso(): void
    {
        $muestra = $this->analisis();

        $soloConsulta = $this->analista(['diagnosticos.consultar_de_otros']);
        $this->actingAs($soloConsulta)->get(route('diagnosticos.edit', $muestra))->assertOk();
        $this->actingAs($soloConsulta)->put(route('diagnosticos.guardar', $muestra), $this->datos())->assertForbidden();
        $this->actingAs($soloConsulta)->put(route('diagnosticos.guardar', $muestra), $this->datos(['accion' => 'emitir']))->assertForbidden();
        $this->actingAs($soloConsulta)->patch(route('diagnosticos.cancelar', $muestra))->assertForbidden();

        // Agregar permite capturarlo y seguir guardando el propio, no el de otro.
        $soloAgregar = $this->analista(['diagnosticos.agregar']);
        $this->actingAs($soloAgregar)->put(route('diagnosticos.guardar', $muestra), $this->datos())->assertRedirect();
        $this->actingAs($soloAgregar)->put(route('diagnosticos.guardar', $muestra), $this->datos())->assertRedirect();
        $otroSoloAgregar = $this->analista(['diagnosticos.agregar', 'diagnosticos.consultar_de_otros']);
        $this->actingAs($otroSoloAgregar)->put(route('diagnosticos.guardar', $muestra), $this->datos())->assertForbidden();
    }

    public function test_un_emitido_solo_se_modifica_con_permiso_de_modificar_emitidos(): void
    {
        $muestra = $this->analisis();
        $user = $this->analista();
        $this->actingAs($user)->put(route('diagnosticos.guardar', $muestra), $this->datos(['accion' => 'emitir']));

        $this->actingAs($user)->put(route('diagnosticos.guardar', $muestra), $this->datos())->assertForbidden();

        $user->permisosGranulares()->create(['clave' => 'diagnosticos.modificar_emitidos']);
        $this->actingAs($user)->put(route('diagnosticos.guardar', $muestra), $this->datos())->assertRedirect();
    }

    public function test_no_se_abre_un_analisis_de_otra_area(): void
    {
        $ajeno = $this->analisis(Area::create(['nombre' => 'Virología']));

        $this->actingAs($this->analista())->get(route('diagnosticos.edit', $ajeno))->assertForbidden();
        $this->actingAs($this->analista())->put(route('diagnosticos.guardar', $ajeno), $this->datos())->assertForbidden();
    }

    public function test_el_diagnostico_de_otro_usuario_requiere_consultar_de_otros(): void
    {
        $muestra = $this->analisis();
        $this->actingAs($this->analista())->put(route('diagnosticos.guardar', $muestra), $this->datos());

        $otro = $this->analista();
        $this->actingAs($otro)->get(route('diagnosticos.edit', $muestra))->assertForbidden();

        $otro->permisosGranulares()->create(['clave' => 'diagnosticos.consultar_de_otros']);
        $this->actingAs($otro)->get(route('diagnosticos.edit', $muestra))->assertOk();
    }

    public function test_en_brucelosis_si_se_capturan_aretes_debe_haber_uno_por_muestra(): void
    {
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Brucella]);
        $muestra = $this->analisis();
        $user = $this->analista();
        $fila = fn (string $aretes) => $this->datos([
            'muestras' => [['cantidad' => 3, 'identificacion' => 'SUERO', 'resultado' => 'negativo', 'aretes' => $aretes]],
        ]);

        $this->actingAs($user)->put(route('diagnosticos.guardar', $muestra), $fila('12334 12335'))
            ->assertSessionHasErrors('muestras.0.aretes');

        $this->actingAs($user)->put(route('diagnosticos.guardar', $muestra), $fila('12334, 12335;12336'))
            ->assertSessionHasNoErrors();

        // Sin aretes no se exige nada.
        $this->actingAs($user)->put(route('diagnosticos.guardar', $muestra), $fila(''))
            ->assertSessionHasNoErrors();
    }

    public function test_fuera_de_brucelosis_los_identificadores_son_texto_libre(): void
    {
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Pcr]);
        $muestra = $this->analisis();

        $this->actingAs($this->analista())->put(route('diagnosticos.guardar', $muestra), $this->datos([
            'muestras' => [['cantidad' => 3, 'identificacion' => 'SUERO', 'resultado' => 'negativo', 'aretes' => 'Lote 12 granja norte']],
        ]))->assertSessionHasNoErrors();

        $this->assertSame('Lote 12 granja norte', $muestra->fresh()->diagnostico->muestras->first()->aretes);
    }

    public function test_los_aretes_admiten_hasta_15000_caracteres(): void
    {
        $muestra = $this->analisis(cantidad: 3000);
        $user = $this->analista();
        // 3000 aretes de 4 dígitos separados por espacio: 14,999 caracteres.
        $aretes = implode(' ', range(1000, 3999));
        $fila = fn (string $aretes) => $this->datos([
            'muestras' => [['cantidad' => 3000, 'identificacion' => 'SUERO', 'resultado' => 'negativo', 'aretes' => $aretes]],
        ]);

        $this->actingAs($user)->put(route('diagnosticos.guardar', $muestra), $fila($aretes))
            ->assertSessionHasNoErrors();
        $this->assertSame($aretes, $muestra->fresh()->diagnostico->muestras->first()->aretes);

        // También 3000 aretes (así no falla por el conteo), pero de 5 dígitos: 17,999 caracteres.
        $largos = implode(' ', range(10000, 12999));
        $this->actingAs($user)->put(route('diagnosticos.guardar', $muestra), $fila($largos))
            ->assertSessionHasErrors('muestras.0.aretes');
        $this->assertStringContainsString('15000', session('errors')->first('muestras.0.aretes'));
    }

    /** Otro análisis en la misma historia clínica. */
    private function otroAnalisis(Muestra $muestra): Muestra
    {
        return $muestra->historiaClinica->muestras()->create([
            'servicio_id' => $muestra->servicio_id,
            'tipo_muestra_id' => $muestra->tipo_muestra_id,
            'cantidad' => 5,
        ]);
    }

    public function test_la_historia_queda_en_resultado_parcial_mientras_no_se_emitan_todos(): void
    {
        $primero = $this->analisis();
        $segundo = $this->otroAnalisis($primero);
        $user = $this->analista();
        $estado = fn () => $primero->historiaClinica->fresh()->estado;

        $this->assertSame(HistoriaClinica::ESTADO_PENDIENTE, $estado());

        // Guardado (en proceso), aún sin emitir nada.
        $this->actingAs($user)->put(route('diagnosticos.guardar', $primero), $this->datos());
        $this->assertSame(HistoriaClinica::ESTADO_RESULTADO_PARCIAL, $estado());

        // Uno emitido y otro pendiente.
        $this->actingAs($user)->put(route('diagnosticos.guardar', $primero), $this->datos(['accion' => 'emitir']));
        $this->assertSame(HistoriaClinica::ESTADO_RESULTADO_PARCIAL, $estado());

        // Todos emitidos.
        $this->actingAs($user)->put(route('diagnosticos.guardar', $segundo), $this->datos(['accion' => 'emitir']));
        $this->assertSame(HistoriaClinica::ESTADO_CONCLUIDA, $estado());
    }

    public function test_volver_a_guardar_un_emitido_regresa_la_historia_a_parcial(): void
    {
        $muestra = $this->analisis();
        $user = $this->analista(['diagnosticos.agregar', 'diagnosticos.modificar', 'diagnosticos.emitir', 'diagnosticos.modificar_emitidos']);

        $this->actingAs($user)->put(route('diagnosticos.guardar', $muestra), $this->datos(['accion' => 'emitir']));
        $this->assertSame(HistoriaClinica::ESTADO_CONCLUIDA, $muestra->historiaClinica->fresh()->estado);

        $this->actingAs($user)->put(route('diagnosticos.guardar', $muestra), $this->datos());
        $this->assertSame(HistoriaClinica::ESTADO_RESULTADO_PARCIAL, $muestra->historiaClinica->fresh()->estado);
    }

    public function test_los_analisis_cancelados_no_impiden_concluir_la_historia(): void
    {
        $primero = $this->analisis();
        $segundo = $this->otroAnalisis($primero);
        $user = $this->analista();

        $this->actingAs($user)->put(route('diagnosticos.guardar', $primero), $this->datos(['accion' => 'emitir']));
        $this->actingAs($user)->patch(route('diagnosticos.cancelar', $segundo));

        $this->assertSame(HistoriaClinica::ESTADO_CONCLUIDA, $primero->historiaClinica->fresh()->estado);
    }

    public function test_cancelar_sin_nada_guardado_no_cambia_la_historia(): void
    {
        $primero = $this->analisis();
        $segundo = $this->otroAnalisis($primero);

        $this->actingAs($this->analista())->patch(route('diagnosticos.cancelar', $segundo));

        $this->assertSame(HistoriaClinica::ESTADO_PENDIENTE, $primero->historiaClinica->fresh()->estado);
    }

    public function test_la_captura_trae_los_bloques_del_perfil_del_area(): void
    {
        $muestra = $this->analisis();
        $user = $this->analista();

        $this->actingAs($user)->get(route('diagnosticos.edit', $muestra))
            ->assertInertia(fn ($page) => $page
                ->where('perfil.clave', 'general')
                ->where('perfil.bloques', []));

        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Brucella]);

        $this->actingAs($user)->get(route('diagnosticos.edit', $muestra))
            ->assertInertia(fn ($page) => $page
                ->where('perfil.clave', 'brucella')
                ->where('perfil.bloques.0.clave', 'generador_brucella'));
    }

    public function test_cada_bloque_tiene_su_componente(): void
    {
        $registro = file_get_contents(resource_path('js/Pages/Diagnosticos/Bloques/index.js'));

        foreach (PerfilDiagnostico::cases() as $perfil) {
            foreach ($perfil->bloques() as $bloque) {
                $this->assertStringContainsString("{$bloque->clave()}:", $registro, "Falta registrar el componente de {$bloque->clave()}.");
            }
        }
    }

    public function test_patologia_guarda_las_observaciones_y_las_trae_al_abrir(): void
    {
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Patologia]);
        $muestra = $this->analisis();
        $user = $this->analista();

        $this->actingAs($user)
            ->put(route('diagnosticos.guardar', $muestra), $this->datos([
                'extras' => ['observaciones' => ['texto' => 'Muestra ligeramente hemolizada.']],
            ]))
            ->assertSessionHasNoErrors();

        $this->assertSame(
            ['texto' => 'Muestra ligeramente hemolizada.'],
            $muestra->fresh()->diagnostico->extras['observaciones'],
        );

        $this->actingAs($user)->get(route('diagnosticos.edit', $muestra))
            ->assertInertia(fn ($page) => $page
                ->where('perfil.bloques.0.clave', 'observaciones')
                ->where('perfil.bloques.0.valor.texto', 'Muestra ligeramente hemolizada.')
                ->where('perfil.bloques.0.props.maximo', Observaciones::MAXIMO));
    }

    public function test_las_observaciones_tienen_un_maximo(): void
    {
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Patologia]);
        $muestra = $this->analisis();

        $this->actingAs($this->analista())
            ->put(route('diagnosticos.guardar', $muestra), $this->datos([
                'extras' => ['observaciones' => ['texto' => str_repeat('a', Observaciones::MAXIMO + 1)]],
            ]))
            ->assertSessionHasErrors('extras.observaciones.texto');
    }

    public function test_un_area_sin_el_bloque_no_guarda_sus_datos(): void
    {
        $muestra = $this->analisis();

        $this->actingAs($this->analista())
            ->put(route('diagnosticos.guardar', $muestra), $this->datos([
                'extras' => ['observaciones' => ['texto' => 'No debería guardarse']],
            ]))
            ->assertSessionHasNoErrors();

        $this->assertNull($muestra->fresh()->diagnostico->extras);
    }

    public function test_serologia_trae_generador_observaciones_e_informacion_adicional(): void
    {
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Serologia]);

        // El generador arma el texto con la descripción del análisis.
        $this->actingAs($this->analista())->get(route('diagnosticos.edit', $this->analisis()))
            ->assertInertia(fn ($page) => $page
                ->where('perfil.bloques.0.clave', 'generador_serologia')
                ->where('perfil.bloques.0.props.analisis', 'Brucella Tarjeta')
                ->where('perfil.bloques.1.clave', 'observaciones')
                ->where('perfil.bloques.2.clave', 'informacion_adicional')
                ->where('perfil.bloques.2.props.archivos', []));
    }

    public function test_serologia_guarda_archivos_y_se_descargan(): void
    {
        Storage::fake(InformacionAdicional::DISCO);
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Serologia]);
        $muestra = $this->analisis();
        $user = $this->analista();

        $this->actingAs($user)
            ->put(route('diagnosticos.guardar', $muestra), $this->datos([
                'extras' => [
                    'observaciones' => ['texto' => 'Sueros lipémicos.'],
                    'informacion_adicional' => ['nuevos' => [UploadedFile::fake()->create('lecturas.pdf', 200, 'application/pdf')]],
                ],
            ]))
            ->assertSessionHasNoErrors();

        $extras = $muestra->fresh()->diagnostico->extras;
        $this->assertSame('Sueros lipémicos.', $extras['observaciones']['texto']);
        $archivo = $extras['informacion_adicional']['archivos'][0];
        $this->assertSame('lecturas.pdf', $archivo['nombre']);
        Storage::disk(InformacionAdicional::DISCO)->assertExists($archivo['ruta']);

        $this->actingAs($user)->get(route('diagnosticos.edit', $muestra))
            ->assertInertia(fn ($page) => $page
                ->where('perfil.bloques.2.valor.conservar', [$archivo['id']])
                ->where('perfil.bloques.2.props.archivos.0.nombre', 'lecturas.pdf')
                ->missing('perfil.bloques.2.props.archivos.0.ruta'));

        // Por omisión se abre en el navegador; con ?descargar=1 se descarga.
        $this->actingAs($user)->get(route('diagnosticos.archivo', [$muestra, $archivo['id']]))
            ->assertOk()
            ->assertHeader('content-disposition', 'inline; filename=lecturas.pdf');

        $this->actingAs($user)->get(route('diagnosticos.archivo', [$muestra, $archivo['id'], 'descargar' => 1]))
            ->assertOk()
            ->assertDownload('lecturas.pdf');

        $this->actingAs($user)->get(route('diagnosticos.archivo', [$muestra, 'no-existe']))
            ->assertNotFound();
    }

    public function test_quitar_un_archivo_lo_borra_al_guardar(): void
    {
        Storage::fake(InformacionAdicional::DISCO);
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Serologia]);
        $muestra = $this->analisis();
        $user = $this->analista();

        $this->actingAs($user)->put(route('diagnosticos.guardar', $muestra), $this->datos([
            'extras' => ['informacion_adicional' => ['nuevos' => [
                UploadedFile::fake()->image('foto.jpg'),
                UploadedFile::fake()->create('equipo.xlsx', 50),
            ]]],
        ]))->assertSessionHasNoErrors();

        [$foto, $equipo] = $muestra->fresh()->diagnostico->extras['informacion_adicional']['archivos'];

        $this->actingAs($user)->put(route('diagnosticos.guardar', $muestra), $this->datos([
            'extras' => ['informacion_adicional' => ['conservar' => [$equipo['id']]]],
        ]))->assertSessionHasNoErrors();

        $this->assertSame([$equipo], $muestra->fresh()->diagnostico->extras['informacion_adicional']['archivos']);
        Storage::disk(InformacionAdicional::DISCO)->assertMissing($foto['ruta']);
        Storage::disk(InformacionAdicional::DISCO)->assertExists($equipo['ruta']);
    }

    public function test_los_archivos_tienen_tipo_y_tamano_maximo(): void
    {
        Storage::fake(InformacionAdicional::DISCO);
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Serologia]);
        $muestra = $this->analisis();

        $this->actingAs($this->analista())->put(route('diagnosticos.guardar', $muestra), $this->datos([
            'extras' => ['informacion_adicional' => ['nuevos' => [
                UploadedFile::fake()->create('script.exe', 10),
                UploadedFile::fake()->create('grande.pdf', InformacionAdicional::MAXIMO_KB + 1, 'application/pdf'),
            ]]],
        ]))->assertSessionHasErrors([
            'extras.informacion_adicional.nuevos.0',
            'extras.informacion_adicional.nuevos.1' => '«grande.pdf» pesa 10 MB; el máximo es 10 MB por archivo.',
        ]);
    }

    public function test_avisa_cuando_el_servidor_no_recibio_el_archivo_por_su_tamano(): void
    {
        Storage::fake(InformacionAdicional::DISCO);
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Serologia]);
        $muestra = $this->analisis();

        // Así llega un archivo que pasa del upload_max_filesize de PHP.
        $ruta = tempnam(sys_get_temp_dir(), 'up');
        $rechazado = new UploadedFile($ruta, 'enorme.pdf', 'application/pdf', UPLOAD_ERR_INI_SIZE, true);

        $this->actingAs($this->analista())->put(route('diagnosticos.guardar', $muestra), $this->datos([
            'extras' => ['informacion_adicional' => ['nuevos' => [$rechazado]]],
        ]))->assertSessionHasErrors('extras.informacion_adicional.nuevos.0');

        $this->assertStringStartsWith(
            'Un archivo es más grande de lo que acepta el servidor (',
            session('errors')->first('extras.informacion_adicional.nuevos.0'),
        );
    }

    public function test_la_captura_trae_los_limites_de_tamano(): void
    {
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Serologia]);

        $this->actingAs($this->analista())->get(route('diagnosticos.edit', $this->analisis()))
            ->assertInertia(fn ($page) => $page
                ->where('perfil.bloques.2.props.maximoKb', InformacionAdicional::maximoKb())
                ->where('perfil.bloques.2.props.maximoKb', fn ($kb) => $kb > 0 && $kb <= InformacionAdicional::MAXIMO_KB)
                ->has('perfil.bloques.2.props.maximoEnvioKb'));
    }

    public function test_el_archivo_se_descarga_solo_con_acceso_al_analisis(): void
    {
        Storage::fake(InformacionAdicional::DISCO);
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Serologia]);
        $muestra = $this->analisis();

        $this->actingAs($this->analista())->put(route('diagnosticos.guardar', $muestra), $this->datos([
            'extras' => ['informacion_adicional' => ['nuevos' => [UploadedFile::fake()->create('a.pdf', 5, 'application/pdf')]]],
        ]));
        $id = $muestra->fresh()->diagnostico->extras['informacion_adicional']['archivos'][0]['id'];

        $otraArea = User::factory()->create(['es_admin' => false]);
        $otraArea->permisosGranulares()->create(['clave' => 'diagnosticos.agregar']);

        $this->actingAs($otraArea)->get(route('diagnosticos.archivo', [$muestra, $id]))->assertForbidden();
    }

    public function test_guardar_por_post_con_method_put_sin_muestras(): void
    {
        $muestra = $this->analisis();

        // Así llega el multipart del navegador: POST con _method y sin el arreglo vacío.
        $this->actingAs($this->analista())
            ->post(route('diagnosticos.guardar', $muestra), ['_method' => 'put', 'accion' => 'guardar', 'fecha_realizacion' => '2026/10/28'])
            ->assertSessionHasNoErrors();

        $this->assertSame(Diagnostico::ESTADO_EN_PROCESO, $muestra->fresh()->diagnostico->estado);
    }

    public function test_cada_area_del_sistema_anterior_trae_sus_bloques(): void
    {
        $esperados = [
            'pcr' => ['generador_muestras'],
            'patologia' => ['observaciones', 'informacion_adicional'],
            'bacteriologia' => ['aislamientos', 'antibiograma', 'observaciones', 'informacion_adicional'],
            'virologia' => ['aislamiento_viral', 'titulos_hi', 'observaciones'],
            'toxicologia' => ['beta_agonistas', 'observaciones'],
            'tuberculosis' => ['generador_tuberculosis', 'observaciones'],
            'recepcion' => ['eliminacion', 'observaciones'],
        ];

        foreach ($esperados as $perfil => $claves) {
            $this->assertSame($claves, array_map(
                fn ($b) => $b->clave(),
                PerfilDiagnostico::from($perfil)->bloques(),
            ), "Bloques de {$perfil}.");
        }
    }

    public function test_patologia_emite_sin_muestras_con_resultado(): void
    {
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Patologia]);
        $muestra = $this->analisis();

        $this->actingAs($this->analista())
            ->put(route('diagnosticos.guardar', $muestra), $this->datos([
                'accion' => 'emitir',
                'muestras' => [],
            ]))
            ->assertSessionHasNoErrors();

        $diagnostico = $muestra->fresh()->diagnostico;
        $this->assertSame(Diagnostico::ESTADO_EMITIDO, $diagnostico->estado);
        $this->assertArrayNotHasKey('hallazgos', $diagnostico->extras ?? []);
    }

    public function test_sin_muestras_no_se_emite_sin_texto_del_resultado(): void
    {
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Patologia]);
        $muestra = $this->analisis();

        $this->actingAs($this->analista())
            ->put(route('diagnosticos.guardar', $muestra), $this->datos(['accion' => 'emitir', 'muestras' => [], 'resultado' => '']))
            ->assertSessionHasErrors('resultado');

        $this->assertNull($muestra->fresh()->diagnostico);
    }

    public function test_bacteriologia_guarda_aislamientos_y_antibiograma(): void
    {
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Bacteriologia]);
        $muestra = $this->analisis();
        $user = $this->analista();

        $this->actingAs($user)
            ->put(route('diagnosticos.guardar', $muestra), $this->datos([
                'extras' => [
                    'aislamientos' => ['filas' => [['muestra' => 'PULMÓN', 'microorganismo' => 'Pasteurella multocida']]],
                    'antibiograma' => [
                        'microorganismo' => 'Pasteurella multocida',
                        'filas' => [
                            ['antibiotico' => 'Enrofloxacina', 'halo' => '24', 'interpretacion' => 'S'],
                            ['antibiotico' => 'Ampicilina', 'halo' => '', 'interpretacion' => 'R'],
                        ],
                    ],
                ],
            ]))
            ->assertSessionHasNoErrors();

        $extras = $muestra->fresh()->diagnostico->extras;
        $this->assertSame('Pasteurella multocida', $extras['aislamientos']['filas'][0]['microorganismo']);
        $this->assertSame(24, $extras['antibiograma']['filas'][0]['halo']);
        $this->assertNull($extras['antibiograma']['filas'][1]['halo']);

        $this->actingAs($user)->get(route('diagnosticos.edit', $muestra))
            ->assertInertia(fn ($page) => $page
                ->where('perfil.bloques.1.clave', 'antibiograma')
                ->where('perfil.bloques.1.valor.filas.1.interpretacion', 'R'));
    }

    public function test_el_antibiograma_valida_la_interpretacion_y_pide_el_microorganismo(): void
    {
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Bacteriologia]);

        $this->actingAs($this->analista())
            ->put(route('diagnosticos.guardar', $this->analisis()), $this->datos([
                'extras' => ['antibiograma' => ['microorganismo' => '', 'filas' => [['antibiotico' => 'Tetraciclina', 'interpretacion' => 'X']]]],
            ]))
            ->assertSessionHasErrors(['extras.antibiograma.microorganismo', 'extras.antibiograma.filas.0.interpretacion']);
    }

    public function test_virologia_guarda_aislamiento_y_titulos_validos(): void
    {
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Virologia]);
        $muestra = $this->analisis();
        $user = $this->analista();

        $this->actingAs($user)
            ->put(route('diagnosticos.guardar', $muestra), $this->datos([
                'extras' => [
                    'aislamiento_viral' => ['pases' => '2', 'hemoaglutinacion' => 'negativa', 'virus' => ''],
                    'titulos_hi' => ['filas' => [['identificacion' => 'AVE 1', 'titulo' => '64'], ['identificacion' => 'AVE 2', 'titulo' => '0']]],
                ],
            ]))
            ->assertSessionHasNoErrors();

        $extras = $muestra->fresh()->diagnostico->extras;
        $this->assertSame(['pases' => 2, 'hemoaglutinacion' => 'negativa', 'virus' => null], $extras['aislamiento_viral']);
        $this->assertSame([64, 0], array_column($extras['titulos_hi']['filas'], 'titulo'));

        $this->actingAs($user)
            ->put(route('diagnosticos.guardar', $muestra), $this->datos([
                'extras' => ['titulos_hi' => ['filas' => [['identificacion' => 'AVE 1', 'titulo' => '50']]]],
            ]))
            ->assertSessionHasErrors('extras.titulos_hi.filas.0.titulo');
    }

    public function test_toxicologia_guarda_concentraciones_con_su_punto_de_corte(): void
    {
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Toxicologia]);
        $muestra = $this->analisis();
        $user = $this->analista();

        $this->actingAs($user)->get(route('diagnosticos.edit', $muestra))
            ->assertInertia(fn ($page) => $page->where('perfil.bloques.0.valor.analito', 'CLENBUTEROL'));

        $this->actingAs($user)
            ->put(route('diagnosticos.guardar', $muestra), $this->datos([
                'extras' => ['beta_agonistas' => [
                    'analito' => 'CLENBUTEROL',
                    'punto_corte' => '0.5',
                    'filas' => [['identificacion' => 'A-1', 'concentracion' => '0.12'], ['identificacion' => 'A-2', 'concentracion' => '2.1']],
                ]],
            ]))
            ->assertSessionHasNoErrors();

        $beta = $muestra->fresh()->diagnostico->extras['beta_agonistas'];
        $this->assertSame(0.5, $beta['punto_corte']);
        $this->assertSame([0.12, 2.1], array_column($beta['filas'], 'concentracion'));

        $this->actingAs($user)
            ->put(route('diagnosticos.guardar', $muestra), $this->datos([
                'extras' => ['beta_agonistas' => ['analito' => 'CLENBUTEROL', 'punto_corte' => '', 'filas' => [['identificacion' => 'A-1', 'concentracion' => '1']]]],
            ]))
            ->assertSessionHasErrors('extras.beta_agonistas.punto_corte');
    }

    public function test_tuberculosis_emite_sin_cultivo_ni_archivos(): void
    {
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Tuberculosis]);
        $muestra = $this->analisis();

        $this->actingAs($this->analista())
            ->put(route('diagnosticos.guardar', $muestra), $this->datos(['accion' => 'emitir', 'muestras' => []]))
            ->assertSessionHasNoErrors();

        $diagnostico = $muestra->fresh()->diagnostico;
        $this->assertSame(Diagnostico::ESTADO_EMITIDO, $diagnostico->estado);
        $this->assertArrayNotHasKey('cultivo_micobacterias', $diagnostico->extras ?? []);
    }

    public function test_recepcion_pide_el_peso_al_emitir(): void
    {
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Recepcion]);
        $muestra = $this->analisis();
        $user = $this->analista();

        $this->actingAs($user)
            ->put(route('diagnosticos.guardar', $muestra), $this->datos([
                'accion' => 'emitir', 'muestras' => [], 'extras' => ['eliminacion' => ['peso_kg' => '', 'manifiesto' => '']],
            ]))
            ->assertSessionHasErrors('extras.eliminacion.peso_kg');

        $this->actingAs($user)
            ->put(route('diagnosticos.guardar', $muestra), $this->datos([
                'accion' => 'emitir', 'muestras' => [], 'extras' => ['eliminacion' => ['peso_kg' => '12.5', 'manifiesto' => 'M-001']],
            ]))
            ->assertSessionHasNoErrors();

        $this->assertSame(['peso_kg' => 12.5, 'manifiesto' => 'M-001'], $muestra->fresh()->diagnostico->extras['eliminacion']);
    }

    /** Un diagnóstico de Serología emitido con un archivo; devuelve el registro del archivo. */
    private function emitidoConArchivo(Muestra $muestra, ?User $user = null): array
    {
        $this->actingAs($user ?? $this->analista())->put(route('diagnosticos.guardar', $muestra), $this->datos([
            'accion' => 'emitir',
            'extras' => ['informacion_adicional' => ['nuevos' => [UploadedFile::fake()->create('lecturas.pdf', 20, 'application/pdf')]]],
        ]))->assertSessionHasNoErrors();

        return $muestra->fresh()->diagnostico->extras['informacion_adicional']['archivos'][0];
    }

    public function test_los_archivos_de_un_emitido_se_cambian_sin_modificar_el_diagnostico(): void
    {
        Storage::fake(InformacionAdicional::DISCO);
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Serologia]);
        $muestra = $this->analisis();
        $viejo = $this->emitidoConArchivo($muestra);
        $antes = $muestra->fresh()->diagnostico;

        // Sin "modificar emitidos" no puede guardar el diagnóstico, pero sí sus archivos.
        $user = $this->analista(['diagnosticos.agregar', 'diagnosticos.modificar', 'diagnosticos.consultar_de_otros']);
        $this->actingAs($user)->get(route('diagnosticos.edit', $muestra))
            ->assertInertia(fn ($page) => $page
                ->where('permisos.guardar', false)
                ->where('permisos.archivos', true)
                ->where('perfil.bloques.2.props.urlGuardar', route('diagnosticos.archivos', $muestra)));

        $this->actingAs($user)->post(route('diagnosticos.archivos', $muestra), [
            'extras' => ['informacion_adicional' => ['nuevos' => [UploadedFile::fake()->image('foto.jpg')]]],
        ])->assertRedirect(route('diagnosticos.edit', $muestra))->assertSessionHasNoErrors();

        $diagnostico = $muestra->fresh()->diagnostico;
        $this->assertSame(['foto.jpg'], array_column($diagnostico->extras['informacion_adicional']['archivos'], 'nombre'));
        Storage::disk(InformacionAdicional::DISCO)->assertMissing($viejo['ruta']);
        $this->assertSame(Diagnostico::ESTADO_EMITIDO, $diagnostico->estado);
        $this->assertSame($antes->resultado, $diagnostico->resultado);
        $this->assertEquals($antes->fecha_emision, $diagnostico->fecha_emision);
    }

    public function test_los_archivos_sueltos_se_validan(): void
    {
        Storage::fake(InformacionAdicional::DISCO);
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Serologia]);
        $muestra = $this->analisis();
        $user = $this->analista();
        $this->emitidoConArchivo($muestra, $user);

        $this->actingAs($user)->post(route('diagnosticos.archivos', $muestra), [
            'extras' => ['informacion_adicional' => ['nuevos' => [UploadedFile::fake()->create('script.exe', 10)]]],
        ])->assertSessionHasErrors('extras.informacion_adicional.nuevos.0');
    }

    public function test_los_archivos_sueltos_requieren_diagnostico_guardado_y_permiso(): void
    {
        Storage::fake(InformacionAdicional::DISCO);
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Serologia]);
        $sinGuardar = $this->analisis();
        $archivo = ['extras' => ['informacion_adicional' => ['nuevos' => [UploadedFile::fake()->create('a.pdf', 5, 'application/pdf')]]]];

        $user = $this->analista();
        $this->actingAs($user)->post(route('diagnosticos.archivos', $sinGuardar), $archivo)->assertForbidden();

        $emitido = $this->analisis();
        $this->emitidoConArchivo($emitido, $user);
        $soloConsulta = $this->analista(['diagnosticos.consultar_de_otros']);
        $this->actingAs($soloConsulta)->post(route('diagnosticos.archivos', $emitido), $archivo)->assertForbidden();

        $emitido->diagnostico->update(['estado' => Diagnostico::ESTADO_CANCELADO]);
        $this->actingAs($user)->post(route('diagnosticos.archivos', $emitido), $archivo)->assertForbidden();
    }

    public function test_un_area_sin_archivos_no_los_guarda_sueltos(): void
    {
        $muestra = $this->analisis();
        $user = $this->analista();
        $this->actingAs($user)->put(route('diagnosticos.guardar', $muestra), $this->datos());

        $this->actingAs($user)->post(route('diagnosticos.archivos', $muestra), [])->assertNotFound();
    }

    /** Una necropsia (siglas NECR...) del área de Patología. */
    private function necropsia(): Muestra
    {
        $this->area->update(['perfil_diagnostico' => PerfilDiagnostico::Patologia]);
        $muestra = $this->analisis(cantidad: 1, descripcion: 'NECR. AVES O MENORES');
        $muestra->servicio->update(['siglas' => 'NECR1']);

        return $muestra;
    }

    /** Servicio de otra área que se pide como complementario, con su tipo de muestra. */
    private function servicioComplementario(Area $area, TipoMuestra $tipo): Servicio
    {
        $servicio = Servicio::create([
            'clave' => 'BTG23', 'siglas' => 'BACTG', 'descripcion' => 'BACTER. GRAL.', 'area_id' => $area->id,
        ]);
        $servicio->tiposMuestra()->attach($tipo->id);

        return $servicio;
    }

    public function test_la_necropsia_emite_sin_resultado_por_muestra_y_agrega_complementarios(): void
    {
        $necropsia = $this->necropsia();
        $bacteriologia = Area::create(['nombre' => 'Bacteriología']);
        $organos = TipoMuestra::create(['nombre' => 'ORGANOS']);
        $servicio = $this->servicioComplementario($bacteriologia, $organos);

        $this->actingAs($this->analista())
            ->put(route('diagnosticos.guardar', $necropsia), $this->datos([
                'accion' => 'emitir',
                'muestras' => [['cantidad' => 1, 'identificacion' => 'CADAVER', 'resultado' => '', 'aretes' => '']],
                'complementarios' => [
                    ['servicio_id' => $servicio->id, 'tipo_muestra_id' => $organos->id, 'cantidad' => 2, 'notas' => 'Pulmón e hígado'],
                ],
            ]))
            ->assertSessionHasNoErrors();

        $diagnostico = $necropsia->fresh()->diagnostico;
        $this->assertSame(Diagnostico::ESTADO_EMITIDO, $diagnostico->estado);
        $this->assertNull($diagnostico->muestras->first()->resultado);

        $complementario = $necropsia->complementarios()->sole();
        $this->assertSame($necropsia->historia_clinica_id, $complementario->historia_clinica_id);
        $this->assertSame($servicio->id, $complementario->servicio_id);
        $this->assertSame(2, $complementario->cantidad);
        $this->assertSame([$organos->id], $complementario->tiposMuestra->pluck('id')->all());
        $this->assertNull($complementario->diagnostico);

        // La historia sigue abierta mientras el complementario esté pendiente.
        $this->assertSame(HistoriaClinica::ESTADO_RESULTADO_PARCIAL, $necropsia->historiaClinica->fresh()->estado);

        // El encargado del área del complementario lo ve pendiente y lo captura igual que los demás.
        $encargado = User::factory()->create(['es_admin' => false]);
        foreach (['diagnosticos.agregar', 'diagnosticos.emitir'] as $clave) {
            $encargado->permisosGranulares()->create(['clave' => $clave]);
        }
        $encargado->areas()->attach($bacteriologia->id);

        $this->actingAs($encargado)->get(route('diagnosticos.index'))
            ->assertInertia(fn ($page) => $page
                ->where('analisis.data.0.id', $complementario->id)
                ->where('analisis.data.0.origen.servicio.siglas', 'NECR1'));

        $this->actingAs($encargado)
            ->put(route('diagnosticos.guardar', $complementario), $this->datos([
                'accion' => 'emitir',
                'muestras' => [['cantidad' => 2, 'identificacion' => 'ORGANOS', 'resultado' => 'negativo', 'aretes' => '']],
            ]))
            ->assertSessionHasNoErrors();

        $this->assertSame(HistoriaClinica::ESTADO_CONCLUIDA, $necropsia->historiaClinica->fresh()->estado);
    }

    public function test_fuera_de_la_necropsia_el_resultado_por_muestra_es_obligatorio_y_no_hay_complementarios(): void
    {
        $muestra = $this->analisis();
        $servicio = $this->servicioComplementario($this->area, TipoMuestra::create(['nombre' => 'ORGANOS']));

        $this->actingAs($this->analista())
            ->put(route('diagnosticos.guardar', $muestra), $this->datos([
                'muestras' => [['cantidad' => 1, 'identificacion' => 'SUERO', 'resultado' => '', 'aretes' => '']],
                'complementarios' => [['servicio_id' => $servicio->id, 'cantidad' => 1]],
            ]))
            ->assertSessionHasErrors(['muestras.0.resultado', 'complementarios']);

        $this->assertSame(0, Muestra::whereNotNull('muestra_origen_id')->count());
    }

    public function test_el_tipo_de_muestra_del_complementario_debe_ser_de_su_servicio(): void
    {
        $necropsia = $this->necropsia();
        $servicio = $this->servicioComplementario($this->area, TipoMuestra::create(['nombre' => 'ORGANOS']));
        $otro = TipoMuestra::create(['nombre' => 'HECES']);

        $this->actingAs($this->analista())
            ->put(route('diagnosticos.guardar', $necropsia), $this->datos([
                'muestras' => [],
                'complementarios' => [['servicio_id' => $servicio->id, 'tipo_muestra_id' => $otro->id, 'cantidad' => 1]],
            ]))
            ->assertSessionHasErrors('complementarios.0.tipo_muestra_id');

        $this->assertSame(0, $necropsia->complementarios()->count());
    }

    public function test_la_captura_de_la_necropsia_trae_sus_complementarios_y_los_servicios_para_pedir(): void
    {
        $necropsia = $this->necropsia();
        $servicio = $this->servicioComplementario($this->area, TipoMuestra::create(['nombre' => 'ORGANOS']));
        $complementario = $necropsia->historiaClinica->muestras()->create([
            'muestra_origen_id' => $necropsia->id, 'servicio_id' => $servicio->id, 'cantidad' => 1,
        ]);

        $this->actingAs($this->analista())->get(route('diagnosticos.edit', $necropsia))
            ->assertInertia(fn ($page) => $page
                ->where('necropsia', true)
                ->where('complementarios.0.id', $complementario->id)
                // Las necropsias no se piden como complementarios.
                ->where('serviciosComplementarios', fn ($lista) => collect($lista)->pluck('siglas')->all() === ['BACTG']));
    }

    public function test_se_quita_un_complementario_pendiente_pero_no_uno_ya_trabajado(): void
    {
        $necropsia = $this->necropsia();
        $servicio = $this->servicioComplementario($this->area, TipoMuestra::create(['nombre' => 'ORGANOS']));
        $crear = fn () => $necropsia->historiaClinica->muestras()->create([
            'muestra_origen_id' => $necropsia->id, 'servicio_id' => $servicio->id, 'cantidad' => 1,
        ]);
        $user = $this->analista();

        $pendiente = $crear();
        $this->actingAs($user)->delete(route('diagnosticos.complementarios.destroy', [$necropsia, $pendiente]))
            ->assertRedirect(route('diagnosticos.edit', $necropsia));
        $this->assertModelMissing($pendiente);

        $trabajado = $crear();
        Diagnostico::create(['muestra_id' => $trabajado->id, 'estado' => Diagnostico::ESTADO_EN_PROCESO, 'fecha_realizacion' => '2026-10-28']);
        $this->actingAs($user)->delete(route('diagnosticos.complementarios.destroy', [$necropsia, $trabajado]))
            ->assertSessionHas('error');
        $this->assertModelExists($trabajado);

        // Un análisis que no es complementario de esta necropsia no se quita por aquí.
        $ajeno = $this->otroAnalisis($necropsia);
        $this->actingAs($user)->delete(route('diagnosticos.complementarios.destroy', [$necropsia, $ajeno]))->assertNotFound();
    }

    public function test_la_necropsia_trae_el_resultado_de_sus_complementarios_emitidos_y_no_de_los_en_proceso(): void
    {
        $necropsia = $this->necropsia();
        $servicio = $this->servicioComplementario($this->area, TipoMuestra::create(['nombre' => 'ORGANOS']));
        $crear = fn () => $necropsia->historiaClinica->muestras()->create([
            'muestra_origen_id' => $necropsia->id, 'servicio_id' => $servicio->id, 'cantidad' => 1,
        ]);
        $emisor = User::factory()->create(['name' => 'Bacterióloga']);

        $emitido = $crear();
        $diagnostico = Diagnostico::create([
            'muestra_id' => $emitido->id, 'estado' => Diagnostico::ESTADO_EMITIDO, 'fecha_realizacion' => '2026-10-28',
            'fecha_emision' => now(), 'emitido_por' => $emisor->id, 'resultado' => '<p>Se aisló E. coli</p>',
        ]);
        $diagnostico->muestras()->create(['cantidad' => 1, 'identificacion' => 'ORGANOS', 'resultado' => 'positivo']);

        $enProceso = $crear();
        Diagnostico::create([
            'muestra_id' => $enProceso->id, 'estado' => Diagnostico::ESTADO_EN_PROCESO, 'fecha_realizacion' => '2026-10-28',
            'resultado' => '<p>Borrador</p>',
        ]);

        $complementarios = $this->actingAs($this->analista())->get(route('diagnosticos.edit', $necropsia))
            ->assertOk()
            ->viewData('page')['props']['complementarios'];

        $this->assertSame('<p>Se aisló E. coli</p>', $complementarios[0]['diagnostico']['resultado']);
        $this->assertSame('Bacterióloga', $complementarios[0]['diagnostico']['emisor']['name']);
        $this->assertSame('positivo', $complementarios[0]['diagnostico']['muestras'][0]['resultado']);

        $this->assertSame(Diagnostico::ESTADO_EN_PROCESO, $complementarios[1]['diagnostico']['estado']);
        $this->assertArrayNotHasKey('resultado', $complementarios[1]['diagnostico']);
        $this->assertArrayNotHasKey('muestras', $complementarios[1]['diagnostico']);
    }

    /** Un análisis ya emitido (e impreso, con folio) por un analista. */
    private function emitido(): Muestra
    {
        $muestra = $this->analisis();
        $this->actingAs($this->analista())
            ->put(route('diagnosticos.guardar', $muestra), $this->datos(['accion' => 'emitir']));
        $muestra->diagnostico->asegurarFolioValidacion();

        return $muestra;
    }

    public function test_un_administrador_cancela_la_emision(): void
    {
        $muestra = $this->emitido();
        $this->assertSame(HistoriaClinica::ESTADO_CONCLUIDA, $muestra->historiaClinica->fresh()->estado);
        $admin = User::factory()->create(['es_admin' => true]);

        $this->actingAs($admin)->get(route('diagnosticos.edit', $muestra))
            ->assertInertia(fn ($page) => $page->where('permisos.cancelarEmision', true));

        $this->actingAs($admin)
            ->patch(route('diagnosticos.cancelar-emision', $muestra))
            ->assertRedirect(route('diagnosticos.edit', $muestra));

        $diagnostico = $muestra->diagnostico->fresh();
        $this->assertSame(Diagnostico::ESTADO_EN_PROCESO, $diagnostico->estado);
        $this->assertNull($diagnostico->fecha_emision);
        // Lo capturado se conserva para corregirlo y volver a emitir.
        $this->assertCount(2, $diagnostico->muestras);

        // Queda registrado quién la canceló y qué emisión era.
        $cancelacion = $diagnostico->cancelacionesEmision()->sole();
        $this->assertSame($admin->id, $cancelacion->user_id);
        $this->assertNotNull($cancelacion->fecha_emision);
        $this->actingAs($admin)->get(route('diagnosticos.edit', $muestra))
            ->assertInertia(fn ($page) => $page
                ->where('diagnostico.cancelaciones_emision.0.usuario.name', $admin->name)
                ->where('diagnostico.cancelaciones_emision.0.created_at', $cancelacion->created_at->format('Y-m-d H:i:s')));
        $this->assertSame(HistoriaClinica::ESTADO_RESULTADO_PARCIAL, $muestra->historiaClinica->fresh()->estado);

        // El QR ya impreso deja de validarlo...
        $this->getJson(route('validacion.show', $diagnostico->folio_validacion))->assertNotFound();

        // ...hasta que se emite de nuevo, con el mismo folio.
        $this->actingAs($admin)->put(route('diagnosticos.guardar', $muestra), $this->datos(['accion' => 'emitir']));
        $this->assertSame($diagnostico->folio_validacion, $muestra->diagnostico->fresh()->folio_validacion);
        $this->getJson(route('validacion.show', $diagnostico->folio_validacion))->assertOk();
    }

    public function test_solo_un_administrador_cancela_la_emision(): void
    {
        $muestra = $this->emitido();
        $analista = $this->analista([
            'diagnosticos.agregar', 'diagnosticos.modificar', 'diagnosticos.emitir',
            'diagnosticos.cancelar', 'diagnosticos.modificar_emitidos', 'diagnosticos.consultar_de_otros',
        ]);

        $this->actingAs($analista)->get(route('diagnosticos.edit', $muestra))
            ->assertInertia(fn ($page) => $page->where('permisos.cancelarEmision', false));

        $this->actingAs($analista)
            ->patch(route('diagnosticos.cancelar-emision', $muestra))
            ->assertForbidden();

        $this->assertSame(Diagnostico::ESTADO_EMITIDO, $muestra->diagnostico->fresh()->estado);
        $this->assertSame(0, $muestra->diagnostico->cancelacionesEmision()->count());
    }

    public function test_solo_se_cancela_la_emision_de_un_diagnostico_emitido(): void
    {
        $muestra = $this->analisis();
        $admin = User::factory()->create(['es_admin' => true]);

        $this->actingAs($admin)->patch(route('diagnosticos.cancelar-emision', $muestra))->assertForbidden();

        $this->actingAs($admin)->put(route('diagnosticos.guardar', $muestra), $this->datos());
        $this->actingAs($admin)->patch(route('diagnosticos.cancelar-emision', $muestra))->assertForbidden();
    }

    public function test_quien_lo_capturo_lo_sigue_guardando_hasta_emitirlo(): void
    {
        $muestra = $this->analisis();
        $analista = $this->analista(['diagnosticos.agregar']);

        $this->actingAs($analista)->put(route('diagnosticos.guardar', $muestra), $this->datos())
            ->assertSessionHasNoErrors();

        $this->actingAs($analista)->get(route('diagnosticos.edit', $muestra))
            ->assertInertia(fn ($page) => $page->where('permisos.guardar', true));

        $this->actingAs($analista)->put(route('diagnosticos.guardar', $muestra), $this->datos(['resultado' => '<p>Corregido</p>']))
            ->assertSessionHasNoErrors();
        $this->assertSame('<p>Corregido</p>', $muestra->diagnostico->fresh()->resultado);
    }

    public function test_el_diagnostico_en_proceso_de_otro_requiere_modificar(): void
    {
        $muestra = $this->analisis();
        $this->actingAs($this->analista())->put(route('diagnosticos.guardar', $muestra), $this->datos());

        $otro = $this->analista(['diagnosticos.agregar', 'diagnosticos.consultar_de_otros']);
        $this->actingAs($otro)->get(route('diagnosticos.edit', $muestra))
            ->assertInertia(fn ($page) => $page->where('permisos.guardar', false));
        $this->actingAs($otro)->put(route('diagnosticos.guardar', $muestra), $this->datos())->assertForbidden();

        $conModificar = $this->analista(['diagnosticos.modificar', 'diagnosticos.consultar_de_otros']);
        $this->actingAs($conModificar)->put(route('diagnosticos.guardar', $muestra), $this->datos())
            ->assertSessionHasNoErrors();
    }
}
