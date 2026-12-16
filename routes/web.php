<?php

use App\Http\Controllers\AreasController;
use App\Http\Controllers\ClientesController;
use App\Http\Controllers\CuestionarioController;
use App\Http\Controllers\DatosGeneralesController;
use App\Http\Controllers\DatosPersonalesController;
use App\Http\Controllers\DiagnosticosController;
use App\Http\Controllers\EspeciesController;
use App\Http\Controllers\EstadosController;
use App\Http\Controllers\FuncionZootecnicasController;
use App\Http\Controllers\HistoriasClinicasController;
use App\Http\Controllers\MantenimientoBaseDatosController;
use App\Http\Controllers\MetodosController;
use App\Http\Controllers\MunicipiosController;
use App\Http\Controllers\NormasController;
use App\Http\Controllers\NotasAbonoController;
use App\Http\Controllers\NotasPagoController;
use App\Http\Controllers\ParametrosOperacionController;
use App\Http\Controllers\ProductosController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\PropietariosController;
use App\Http\Controllers\PruebasController;
use App\Http\Controllers\RazasController;
use App\Http\Controllers\ReporteMovimientosNotasPagoController;
use App\Http\Controllers\ReporteResultadosController;
use App\Http\Controllers\RolController;
use App\Http\Controllers\ServiciosController;
use App\Http\Controllers\TiposMuestraController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\ValidacionResultadoController;
use App\Support\AccesosRapidos;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Auth::check()
        ? redirect()->route('dashboard')
        : redirect()->route('login');
});

Route::get('/dashboard', function (Request $request) {
    return Inertia::render('Dashboard', [
        'accesosRapidos' => AccesosRapidos::elegidos($request->user()),
    ]);
})->middleware(['auth', 'verified'])->name('dashboard');

// Pública: la consulta la página de validación del QR de la hoja de
// resultados (deploy/validar.php, en el dominio principal). Todas las
// consultas llegan desde ese servidor, así que el límite es para todos los
// visitantes juntos; contra adivinar folios protege que sean aleatorios.
Route::get('validacion/{folio}', ValidacionResultadoController::class)
    ->where('folio', '[A-Za-z0-9-]{1,20}')
    ->middleware('throttle:120,1')
    ->name('validacion.show');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::post('/profile/avatar', [ProfileController::class, 'updateAvatar'])->name('profile.avatar.update');
    Route::get('/profile/avatar/{user}', [ProfileController::class, 'showAvatar'])->name('profile.avatar.show');

    Route::get('seguridad/datos-personales', [DatosPersonalesController::class, 'edit'])->name('datos-personales.edit');
    Route::put('seguridad/datos-personales', [DatosPersonalesController::class, 'update'])->name('datos-personales.update');
    Route::put('seguridad/datos-personales/contrasena', [DatosPersonalesController::class, 'updatePassword'])->name('datos-personales.update-password');
    Route::put('seguridad/datos-personales/accesos-rapidos', [DatosPersonalesController::class, 'updateAccesosRapidos'])->name('datos-personales.update-accesos-rapidos');

    Route::resource('users', UserController::class);
    Route::patch('users/{user}/borrar-contrasena', [UserController::class, 'borrarContrasena'])
        ->name('users.borrar-contrasena');
    // Str::singular('roles') da 'role', que no coincide con el argumento $rol.
    Route::resource('roles', RolController::class)
        ->except(['show'])
        ->parameters(['roles' => 'rol']);

    // Hoja para imprimir la lista entera de cada catálogo. Va antes de los
    // resource para que 'imprimir' no se tome como el id de un registro.
    foreach ([
        'especies' => EspeciesController::class,
        'estados' => EstadosController::class,
        'metodos' => MetodosController::class,
        'municipios' => MunicipiosController::class,
        'pruebas' => PruebasController::class,
        'razas' => RazasController::class,
        'tipos-muestra' => TiposMuestraController::class,
        'normas' => NormasController::class,
        'propietarios' => PropietariosController::class,
        'clientes' => ClientesController::class,
        'productos' => ProductosController::class,
        'servicios' => ServiciosController::class,
        'funcion-zootecnicas' => FuncionZootecnicasController::class,
        'areas' => AreasController::class,
    ] as $modulo => $controlador) {
        Route::get("{$modulo}/imprimir", [$controlador, 'imprimir'])->name("{$modulo}.imprimir");
    }

    Route::resource('areas', AreasController::class);

    Route::get('configuracion/datos-generales', [DatosGeneralesController::class, 'edit'])->name('datos-generales.edit');
    Route::put('configuracion/datos-generales', [DatosGeneralesController::class, 'update'])->name('datos-generales.update');

    Route::get('configuracion/parametros-operacion', [ParametrosOperacionController::class, 'edit'])->name('parametros-operacion.edit');
    Route::put('configuracion/parametros-operacion', [ParametrosOperacionController::class, 'update'])->name('parametros-operacion.update');

    Route::get('configuracion/mantenimiento-base-datos', [MantenimientoBaseDatosController::class, 'index'])->name('mantenimiento-base-datos.index');

    // Alta y baja de miembros del área desde el propio catálogo de áreas.
    Route::post('areas/{area}/usuarios', [AreasController::class, 'agregarUsuario'])
        ->name('areas.usuarios.store');
    Route::delete('areas/{area}/usuarios/{user}', [AreasController::class, 'quitarUsuario'])
        ->name('areas.usuarios.destroy');

    Route::resource('estados', EstadosController::class);
    Route::resource('propietarios', PropietariosController::class);
    Route::resource('municipios', MunicipiosController::class);
    // Str::singular('especies') da 'especy', que no coincide con el argumento
    // $especie del controlador y rompe el model binding implícito.
    Route::resource('especies', EspeciesController::class)
        ->parameters(['especies' => 'especie']);
    Route::resource('razas', RazasController::class);
    Route::resource('pruebas', PruebasController::class);
    Route::resource('funcion-zootecnicas', FuncionZootecnicasController::class);
    Route::resource('metodos', MetodosController::class);
    Route::resource('tipos-muestra', TiposMuestraController::class)
        ->parameters(['tipos-muestra' => 'tipo_muestra']);
    // Alta rápida de catálogos (método, categoría, área...) desde el formulario del análisis.
    Route::post('servicios/catalogo/{catalogo}', [ServiciosController::class, 'storeCatalogo'])
        ->name('servicios.store-catalogo');
    // Modificar y eliminar desde el formulario; el permiso se revisa en el controlador.
    Route::patch('servicios/catalogo/{catalogo}/{id}', [ServiciosController::class, 'updateCatalogo'])
        ->whereNumber('id')
        ->name('servicios.update-catalogo');
    Route::delete('servicios/catalogo/{catalogo}/{id}', [ServiciosController::class, 'destroyCatalogo'])
        ->whereNumber('id')
        ->name('servicios.destroy-catalogo');
    // Activar/desactivar; el permiso se revisa en el controlador.
    Route::patch('servicios/{servicio}/activo', [ServiciosController::class, 'updateActivo'])
        ->name('servicios.update-activo');
    // Catálogo de normas: activar/desactivar (permiso revisado en el controlador).
    Route::patch('normas/{norma}/activo', [NormasController::class, 'updateActivo'])
        ->name('normas.update-activo');
    Route::resource('normas', NormasController::class);
    // Análisis y productos sólo se eliminan si nada los usa; si no, se desactivan.
    Route::resource('servicios', ServiciosController::class);
    Route::resource('productos', ProductosController::class);
    Route::resource('clientes', ClientesController::class);

    Route::controller(NotasPagoController::class)
        ->prefix('notas-pago')
        ->name('notas-pago.')
        ->group(function () {
            Route::get('/', 'index')->name('index');
            Route::get('nueva', 'create')->name('create');
            Route::post('/', 'store')->name('store');
            Route::get('{notaPago}/imprimir', 'imprimir')->whereNumber('notaPago')->name('imprimir');
            Route::get('{notaPago}/editar', 'edit')->whereNumber('notaPago')->name('edit');
            Route::put('{notaPago}', 'update')->whereNumber('notaPago')->name('update');
            Route::patch('{notaPago}/cancelar', 'cancelar')->whereNumber('notaPago')->name('cancelar');
            Route::post('clientes', 'storeCliente')->name('store-cliente');
            Route::patch('clientes/{cliente}', 'updateCliente')->name('update-cliente');
            Route::delete('clientes/{cliente}', 'destroyCliente')->name('destroy-cliente');
            Route::get('historias-clinicas', 'buscarHistorias')->name('buscar-historias');
            Route::get('historias-clinicas/conceptos', 'conceptosDeHistorias')->name('conceptos-de-historias');
        });

    // 'notas-abono' no es un módulo de config/modulos.php: el permiso
    // granular se revisa en el controlador.
    Route::controller(NotasAbonoController::class)
        ->prefix('notas-abono')
        ->name('notas-abono.')
        ->group(function () {
            Route::get('/', 'index')->name('index');
            Route::get('nueva', 'create')->name('create');
            Route::post('/', 'store')->name('store');
            Route::patch('{notaAbono}/cancelar', 'cancelar')->whereNumber('notaAbono')->name('cancelar');
        });

    // 'diagnosticos' no es un módulo de config/modulos.php: el permiso
    // granular se revisa en el controlador.
    Route::controller(DiagnosticosController::class)
        ->prefix('diagnosticos')
        ->name('diagnosticos.')
        ->group(function () {
            Route::get('/', 'index')->name('index');
            Route::get('analisis/{muestra}', 'edit')->whereNumber('muestra')->name('edit');
            Route::put('analisis/{muestra}', 'guardar')->whereNumber('muestra')->name('guardar');
            Route::patch('analisis/{muestra}/cancelar', 'cancelar')->whereNumber('muestra')->name('cancelar');
            Route::patch('analisis/{muestra}/cancelar-emision', 'cancelarEmision')->whereNumber('muestra')->name('cancelar-emision');
            Route::get('analisis/{muestra}/archivos/{archivo}', 'archivo')->whereNumber('muestra')->name('archivo');
            Route::post('analisis/{muestra}/archivos', 'guardarArchivos')->whereNumber('muestra')->name('archivos');
            Route::delete('analisis/{muestra}/complementarios/{complementario}', 'quitarComplementario')
                ->whereNumber(['muestra', 'complementario'])->name('complementarios.destroy');
        });

    // El catálogo de preguntas se expone bajo 'cuestionario' pero el modelo es Pregunta.
    Route::resource('cuestionario', CuestionarioController::class)
        ->except(['show'])
        ->parameters(['cuestionario' => 'pregunta']);

    // Altas, ediciones y bajas de registros relacionados que se hacen desde los
    // modales de la historia clínica (vía axios, sin recargar la página).
    Route::controller(HistoriasClinicasController::class)
        ->prefix('historias-clinicas')
        ->name('historias-clinicas.')
        ->group(function () {
            Route::post('propietario', 'storePropietario')->name('store-propietario');
            Route::patch('propietario/{propietario}', 'updatePropietario')->name('update-propietario');
            Route::delete('propietario/{propietario}', 'destroyPropietario')->name('destroy-propietario');

            Route::post('direccion', 'storeDireccion')->name('store-direccion');
            Route::patch('direccion/{direccion}', 'updateDireccion')->name('update-direccion');
            Route::delete('direccion/{direccion}', 'destroyDireccion')->name('destroy-direccion');

            Route::post('explotacion', 'storeExplotacion')->name('store-explotacion');
            Route::patch('explotacion/{explotacion}', 'updateExplotacion')->name('update-explotacion');
            Route::delete('explotacion/{explotacion}', 'destroyExplotacion')->name('destroy-explotacion');

            Route::post('especie', 'storeEspecie')->name('store-especie');
            Route::patch('especie/{especie}', 'updateEspecie')->name('update-especie');
            Route::delete('especie/{especie}', 'destroyEspecie')->name('destroy-especie');

            Route::post('raza', 'storeRaza')->name('store-raza');
            Route::patch('raza/{raza}', 'updateRaza')->name('update-raza');
            Route::delete('raza/{raza}', 'destroyRaza')->name('destroy-raza');

            Route::post('tipo-muestra', 'storeTipoMuestra')->name('store-tipo-muestra');

            Route::post('funcion-zootecnica', 'storeFuncionZootecnica')->name('store-funcion-zootecnica');
            Route::patch('funcion-zootecnica/{funcion_zootecnica}', 'updateFuncionZootecnica')->name('update-funcion-zootecnica');
            Route::delete('funcion-zootecnica/{funcion_zootecnica}', 'destroyFuncionZootecnica')->name('destroy-funcion-zootecnica');

            Route::patch('preferencias-listado', 'preferenciasListado')->name('preferencias-listado');

            Route::get('ticket/{historia_clinica}', 'ticket')->name('ticket');
            Route::patch('{historia_clinica}/cancelar', 'cancel')->name('cancelar');
        });

    // El permiso granular del reporte se revisa en el controlador.
    Route::controller(ReporteMovimientosNotasPagoController::class)
        ->prefix('reportes/movimientos-notas-pago')
        ->name('reportes.movimientos-notas-pago')
        ->group(function () {
            Route::get('/', 'filtros');
            Route::get('reporte', 'reporte')->name('.reporte');
        });

    // Hoja de resultados: la lista de análisis de la historia y la hoja de
    // cada análisis emitido; requieren el permiso de ver historias clínicas
    // (ver 'resultados', 'vista-previa-resultado' e 'imprimir-resultado' en
    // config/modulos.php).
    Route::get('historias-clinicas/{historia_clinica}/resultados', [ReporteResultadosController::class, 'index'])
        ->name('historias-clinicas.resultados');
    Route::get('historias-clinicas/{historia_clinica}/resultados/{muestra}', [ReporteResultadosController::class, 'show'])
        ->name('historias-clinicas.vista-previa-resultado');
    Route::post('historias-clinicas/{historia_clinica}/resultados/{muestra}/imprimir', [ReporteResultadosController::class, 'imprimir'])
        ->name('historias-clinicas.imprimir-resultado');
    Route::get('historias-clinicas/{historia_clinica}/resultados/{muestra}/anexos/{archivo}', [ReporteResultadosController::class, 'anexo'])
        ->name('historias-clinicas.anexo-resultado');

    // Str::singular('historias-clinicas') da 'historias_clinica', que no coincide
    // con el argumento $historiaClinica del controlador.
    Route::resource('historias-clinicas', HistoriasClinicasController::class)
        ->parameters(['historias-clinicas' => 'historia_clinica']);
});

require __DIR__.'/auth.php';
