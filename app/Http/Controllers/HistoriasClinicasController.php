<?php

namespace App\Http\Controllers;

use App\Models\DatosGeneral;
use App\Models\Diagnostico;
use App\Models\Direccion;
use App\Models\Especie;
use App\Models\Estado;
use App\Models\Explotacion;
use App\Models\FuncionZootecnica;
use App\Models\HistoriaClinica;
use App\Models\Municipio;
use App\Models\Pregunta;
use App\Models\Propietario;
use App\Models\Prueba;
use App\Models\Raza;
use App\Models\Servicio;
use App\Models\TipoMuestra;
use App\Support\ListadoHistoriasClinicas;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class HistoriasClinicasController extends Controller
{
    public function index(Request $request): Response
    {
        $filtroKeys = ['fecha_desde', 'fecha_hasta', 'propietario', 'numero_caso', 'especie_id', 'ejercicio', 'estado', 'impreso'];

        // Sin ningún filtro (primera visita, o tras guardar) se listan todas
        // las historias que no están concluidas ni canceladas, pero los filtros del
        // formulario llegan vacíos para empezar una búsqueda.
        $porDefecto = ! $request->hasAny($filtroKeys);
        $preferencias = ListadoHistoriasClinicas::preferencias($request->user());

        $fechaDesde = $request->input('fecha_desde', '');
        $fechaHasta = $request->input('fecha_hasta', '');
        $propietario = trim((string) $request->input('propietario', ''));
        $numeroCaso = $request->input('numero_caso', '');
        $especieId = $request->input('especie_id', '');
        $ejercicio = $request->input('ejercicio', '');
        $estado = $request->input('estado', '');
        $impreso = $request->input('impreso', '');

        // Estado e impreso vienen de un desplegable: un valor fuera del catálogo
        // se ignora en vez de filtrar por algo que no existe.
        $estado = in_array($estado, HistoriaClinica::ESTADOS, true) ? $estado : '';
        $impreso = in_array($impreso, HistoriaClinica::IMPRESOS, true) ? $impreso : '';

        $historias = HistoriaClinica::with([
            'propietario',
            'explotacion:id,nombre',
            'especie:id,nombre',
            'funcionZootecnica:id,nombre',
            'creadoPor',
            // La columna "Análisis" del listado muestra la descripción de cada uno.
            'muestras' => fn ($q) => $q->orderBy('id')->select('id', 'historia_clinica_id', 'servicio_id'),
            'muestras.servicio:id,descripcion',
        ])
            // El botón de imprimir resultados sale en cuanto hay un análisis emitido.
            ->withExists(['muestras as tiene_resultados' => fn ($q) => $q
                ->whereHas('diagnostico', fn ($d) => $d->where('estado', Diagnostico::ESTADO_EMITIDO))])
            ->when($porDefecto, fn ($q) => $q->whereNotIn('estado', [HistoriaClinica::ESTADO_CONCLUIDA, HistoriaClinica::ESTADO_CANCELADA]))
            ->when(filled($fechaDesde), fn ($q) => $q->whereDate('fecha_recepcion', '>=', $fechaDesde))
            ->when(filled($fechaHasta), fn ($q) => $q->whereDate('fecha_recepcion', '<=', $fechaHasta))
            ->when(filled($propietario), fn ($q) => $q->whereHas('propietario', fn ($sq) => $sq->whereRaw("CONCAT(nombre, ' ', COALESCE(apellidos, '')) LIKE ?", ["%{$propietario}%"])
            ))
            ->when(filled($numeroCaso), fn ($q) => $q->where('numero_caso', (int) $numeroCaso))
            ->when(filled($especieId), fn ($q) => $q->where('especie_id', (int) $especieId))
            ->when(filled($ejercicio), fn ($q) => $q->where('ejercicio', (int) $ejercicio))
            ->when(filled($estado), fn ($q) => $q->where('estado', $estado))
            ->when(filled($impreso), fn ($q) => $q->where('impreso', $impreso))
            ->tap(fn ($q) => ListadoHistoriasClinicas::ordenar($q, $preferencias['orden']['campo'], $preferencias['orden']['direccion']))
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('HistoriasClinicas/Index', [
            'historias' => $historias,
            'filtros' => [
                'fecha_desde' => $fechaDesde,
                'fecha_hasta' => $fechaHasta,
                'propietario' => $propietario,
                'numero_caso' => $numeroCaso,
                'especie_id' => $especieId,
                'ejercicio' => $ejercicio,
                'estado' => $estado,
                'impreso' => $impreso,
            ],
            'porDefecto' => $porDefecto,
            'columnasDisponibles' => ListadoHistoriasClinicas::disponibles(),
            'preferencias' => $preferencias,
            'especies' => Especie::orderBy('nombre')->get(['id', 'nombre']),
        ]);
    }

    /**
     * Guarda las columnas visibles (en su orden) y/o el orden del listado del
     * usuario en sesión; con 'restablecer' vuelve a los valores por defecto.
     */
    public function preferenciasListado(Request $request): RedirectResponse
    {
        $validados = $request->validate([
            'restablecer' => ['sometimes', 'boolean'],
            'columnas' => ['sometimes', 'array', 'min:1'],
            'columnas.*' => ['string', 'distinct', Rule::in(array_keys(ListadoHistoriasClinicas::COLUMNAS))],
            'orden' => ['sometimes', 'array'],
            'orden.campo' => ['required_with:orden', Rule::in(ListadoHistoriasClinicas::ordenables())],
            'orden.direccion' => ['required_with:orden', Rule::in(['asc', 'desc'])],
        ]);

        ListadoHistoriasClinicas::guardar(
            $request->user(),
            Arr::only($validados, ['columnas', 'orden']),
            $request->boolean('restablecer'),
        );

        return back();
    }

    public function create(): Response
    {
        return Inertia::render('HistoriasClinicas/Create', $this->datosFormulario());
    }

    /**
     * Catálogos del formulario de captura, que sirve tanto para el alta como
     * para la edición. Al editar, los servicios ya usados en la historia se
     * incluyen aunque se hayan desactivado después, para no perderlos.
     *
     * @param  list<int>  $serviciosUsados
     * @return array<string, mixed>
     */
    private function datosFormulario(array $serviciosUsados = []): array
    {
        return [
            'propietarios' => Propietario::orderBy('apellidos')->orderBy('nombre')->get(['id', 'nombre', 'apellidos', 'telefono', 'curp', 'rfc']),
            'direcciones' => Direccion::with(['municipio', 'estado'])->get(['id', 'propietario_id', 'calle', 'numero_exterior', 'numero_interior', 'colonia', 'municipio_id', 'estado_id', 'codigo_postal']),
            'explotaciones' => Explotacion::with('municipio')->get(['id', 'propietario_id', 'nombre', 'direccion', 'estado_id', 'municipio_id', 'caseta', 'lote', 'parvada']),
            'especies' => Especie::orderBy('nombre')->get(['id', 'nombre']),
            'razas' => Raza::orderBy('nombre')->get(['id', 'nombre', 'especie_id']),
            'estados' => Estado::orderBy('nombre')->get(['id', 'nombre']),
            'municipios' => Municipio::orderBy('nombre')->get(['id', 'nombre', 'estado_id']),
            // Cada servicio trae los tipos de muestra elegidos en su alta del
            // catálogo de análisis: son las únicas opciones de "Tipo de muestra".
            'servicios' => Servicio::where('activo', true)
                ->when($serviciosUsados !== [], fn ($q) => $q->orWhereIn('id', $serviciosUsados))
                ->with(['tiposMuestra' => fn ($q) => $q->orderBy('nombre')->select('tipo_muestras.id', 'tipo_muestras.nombre')])
                ->orderBy('descripcion')
                ->get(['id', 'clave', 'descripcion']),
            'funciones_zootecnicas' => FuncionZootecnica::with('especies:id')->orderBy('nombre')->get(['id', 'nombre'])
                ->map(fn ($f) => $this->funcionConEspecies($f)),
            'preguntas' => Pregunta::vigentes()->get(['id', 'texto', 'tipo']),
        ];
    }

    public function storePropietario(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:150'],
            'apellidos' => ['nullable', 'string', 'max:150'],
            'curp' => ['nullable', 'string', 'size:18', 'unique:propietarios,curp'],
            'rfc' => ['nullable', 'string', 'min:12', 'max:13', 'unique:propietarios,rfc'],
            'telefono' => ['nullable', 'digits:10'],
        ], [
            'curp.size' => 'La CURP debe tener exactamente 18 caracteres.',
            'curp.unique' => 'Ya existe un propietario con esa CURP.',
            'rfc.min' => 'El RFC debe tener al menos 12 caracteres.',
            'rfc.max' => 'El RFC no puede tener más de 13 caracteres.',
            'rfc.unique' => 'Ya existe un propietario con ese RFC.',
            'telefono.digits' => 'El teléfono debe tener exactamente 10 dígitos.',
        ]);

        $propietario = Propietario::create([
            'nombre' => $validated['nombre'],
            'apellidos' => $validated['apellidos'] ?? null,
            'curp' => isset($validated['curp']) ? strtoupper($validated['curp']) : null,
            'rfc' => isset($validated['rfc']) ? strtoupper($validated['rfc']) : null,
            'telefono' => $validated['telefono'] ?? null,
        ]);

        return response()->json($propietario);
    }

    public function storeDireccion(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'propietario_id' => ['required', 'integer', 'exists:propietarios,id'],
            'calle' => ['required', 'string', 'max:200'],
            'numero_exterior' => ['nullable', 'string', 'max:20'],
            'numero_interior' => ['nullable', 'string', 'max:20'],
            'colonia' => ['nullable', 'string', 'max:150'],
            'estado_id' => ['required', 'integer', 'exists:estados,id'],
            'municipio_id' => ['required', 'integer', 'exists:municipios,id'],
            'codigo_postal' => ['nullable', 'string', 'max:10'],
        ]);

        $direccion = Direccion::create($validated);

        return response()->json($direccion->load(['municipio', 'estado']));
    }

    public function storeFuncionZootecnica(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:150'],
            'especie_id' => ['required', 'integer', 'exists:especies,id'],
        ]);

        // Las funciones se comparten entre especies: si ya existe una con ese
        // nombre, solo se le agrega la especie.
        $funcion = FuncionZootecnica::firstOrCreate(['nombre' => trim($validated['nombre'])]);
        $funcion->especies()->syncWithoutDetaching([$validated['especie_id']]);

        return response()->json($this->funcionConEspecies($funcion->load('especies:id')));
    }

    /**
     * @return array{id: int, nombre: string, especie_ids: list<int>}
     */
    private function funcionConEspecies(FuncionZootecnica $funcion): array
    {
        return [
            'id' => $funcion->id,
            'nombre' => $funcion->nombre,
            'especie_ids' => $funcion->especies->pluck('id')->all(),
        ];
    }

    public function storeEspecie(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:100', 'unique:especies'],
        ]);

        $especie = Especie::create($validated);

        return response()->json($especie);
    }

    public function storeRaza(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:100'],
            'especie_id' => ['required', 'integer', 'exists:especies,id'],
        ]);

        // El nombre solo es único dentro de la especie: si la especie ya tiene
        // esa raza (sin importar mayúsculas) se devuelve la existente para
        // seleccionarla; si no, se crea para esta especie aunque el nombre ya
        // exista en otra.
        $nombre = trim($validated['nombre']);
        $raza = Raza::where('especie_id', $validated['especie_id'])
            ->whereRaw('LOWER(nombre) = ?', [mb_strtolower($nombre)])
            ->first()
            ?? Raza::create(['nombre' => $nombre, 'especie_id' => $validated['especie_id']]);

        return response()->json($raza);
    }

    /**
     * Agrega un tipo de muestra a un análisis desde la captura de la historia,
     * sin pasar por el catálogo. Si el tipo ya existe en el catálogo general
     * (sin importar mayúsculas) se reutiliza; si no, se crea. En ambos casos
     * queda asignado al análisis.
     */
    public function storeTipoMuestra(Request $request): JsonResponse
    {
        // Igual que en el catálogo de tipos de muestra: se guarda en mayúsculas.
        $request->merge(['nombre' => mb_strtoupper(trim((string) $request->input('nombre')))]);

        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:150'],
            'servicio_id' => ['required', 'integer', 'exists:servicios,id'],
        ]);

        $tipo = TipoMuestra::general()->where('nombre', $validated['nombre'])->first()
            ?? TipoMuestra::create(['nombre' => $validated['nombre'], 'prueba_id' => null]);

        Servicio::findOrFail($validated['servicio_id'])->tiposMuestra()->syncWithoutDetaching([$tipo->id]);

        return response()->json($tipo->only(['id', 'nombre']));
    }

    /*
    |--------------------------------------------------------------------------
    | Edición / eliminación en línea (modales del formulario de alta)
    |--------------------------------------------------------------------------
    */

    /**
     * Impide eliminar un registro que todavía está referenciado.
     * Responde 409 para que el modal muestre el motivo.
     */
    private function bloquearSiEnUso(bool $enUso, string $mensaje): void
    {
        abort_if($enUso, 409, $mensaje);
    }

    public function updatePropietario(Request $request, Propietario $propietario): JsonResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:150'],
            'apellidos' => ['nullable', 'string', 'max:150'],
            'curp' => ['nullable', 'string', 'size:18', Rule::unique('propietarios', 'curp')->ignore($propietario->id)],
            'rfc' => ['nullable', 'string', 'min:12', 'max:13', Rule::unique('propietarios', 'rfc')->ignore($propietario->id)],
            'telefono' => ['nullable', 'digits:10'],
        ], [
            'curp.size' => 'La CURP debe tener exactamente 18 caracteres.',
            'curp.unique' => 'Ya existe un propietario con esa CURP.',
            'rfc.min' => 'El RFC debe tener al menos 12 caracteres.',
            'rfc.max' => 'El RFC no puede tener más de 13 caracteres.',
            'rfc.unique' => 'Ya existe un propietario con ese RFC.',
            'telefono.digits' => 'El teléfono debe tener exactamente 10 dígitos.',
        ]);

        $propietario->update([
            'nombre' => $validated['nombre'],
            'apellidos' => $validated['apellidos'] ?? null,
            'curp' => isset($validated['curp']) ? strtoupper($validated['curp']) : null,
            'rfc' => isset($validated['rfc']) ? strtoupper($validated['rfc']) : null,
            'telefono' => $validated['telefono'] ?? null,
        ]);

        return response()->json($propietario);
    }

    public function destroyPropietario(Propietario $propietario): JsonResponse
    {
        // La FK es CASCADE: borrarlo arrastraría sus direcciones e historias clínicas.
        $this->bloquearSiEnUso(
            HistoriaClinica::where('propietario_id', $propietario->id)->exists(),
            'No se puede eliminar: el propietario tiene historias clínicas registradas.',
        );
        $this->bloquearSiEnUso(
            Direccion::where('propietario_id', $propietario->id)->exists(),
            'No se puede eliminar: el propietario tiene direcciones registradas.',
        );

        $propietario->delete();

        return response()->json(['id' => $propietario->id]);
    }

    public function updateDireccion(Request $request, Direccion $direccion): JsonResponse
    {
        $validated = $request->validate([
            'calle' => ['required', 'string', 'max:200'],
            'numero_exterior' => ['nullable', 'string', 'max:20'],
            'numero_interior' => ['nullable', 'string', 'max:20'],
            'colonia' => ['nullable', 'string', 'max:150'],
            'estado_id' => ['required', 'integer', 'exists:estados,id'],
            'municipio_id' => ['required', 'integer', 'exists:municipios,id'],
            'codigo_postal' => ['nullable', 'string', 'max:10'],
        ]);

        $direccion->update($validated);

        return response()->json($direccion->load(['municipio', 'estado']));
    }

    public function destroyDireccion(Direccion $direccion): JsonResponse
    {
        $this->bloquearSiEnUso(
            HistoriaClinica::where('direccion_id', $direccion->id)->exists(),
            'No se puede eliminar: la dirección está usada en historias clínicas.',
        );

        $direccion->delete();

        return response()->json(['id' => $direccion->id]);
    }

    /* ── Explotación ── */

    public function storeExplotacion(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'propietario_id' => ['required', 'integer', 'exists:propietarios,id'],
            'nombre' => ['required', 'string', 'max:200'],
            'direccion' => ['nullable', 'string', 'max:300'],
            'estado_id' => ['nullable', 'integer', 'exists:estados,id'],
            'municipio_id' => ['nullable', 'integer', 'exists:municipios,id'],
            'caseta' => ['nullable', 'string', 'max:50'],
            'lote' => ['nullable', 'string', 'max:50'],
            'parvada' => ['nullable', 'string', 'max:50'],
        ]);

        $explotacion = Explotacion::create($validated);

        return response()->json($explotacion->load('municipio'));
    }

    public function updateExplotacion(Request $request, Explotacion $explotacion): JsonResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:200'],
            'direccion' => ['nullable', 'string', 'max:300'],
            'estado_id' => ['nullable', 'integer', 'exists:estados,id'],
            'municipio_id' => ['nullable', 'integer', 'exists:municipios,id'],
            'caseta' => ['nullable', 'string', 'max:50'],
            'lote' => ['nullable', 'string', 'max:50'],
            'parvada' => ['nullable', 'string', 'max:50'],
        ]);

        $explotacion->update($validated);

        return response()->json($explotacion->load('municipio'));
    }

    public function destroyExplotacion(Explotacion $explotacion): JsonResponse
    {
        $this->bloquearSiEnUso(
            HistoriaClinica::where('explotacion_id', $explotacion->id)->exists(),
            'No se puede eliminar: la explotación está usada en historias clínicas.',
        );

        $explotacion->delete();

        return response()->json(['id' => $explotacion->id]);
    }

    public function updateEspecie(Request $request, Especie $especie): JsonResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:100', Rule::unique('especies')->ignore($especie->id)],
        ]);

        $especie->update($validated);

        return response()->json($especie);
    }

    public function destroyEspecie(Especie $especie): JsonResponse
    {
        $this->bloquearSiEnUso(
            HistoriaClinica::where('especie_id', $especie->id)->exists(),
            'No se puede eliminar: la especie está usada en historias clínicas.',
        );
        // Razas y pruebas quedarían con especie_id nulo (SET NULL) e invisibles
        // en el formulario, así que también bloqueamos. Las funciones
        // zootécnicas se comparten: solo se suelta el enlace.
        $this->bloquearSiEnUso(
            Raza::where('especie_id', $especie->id)->exists()
                || Prueba::where('especie_id', $especie->id)->exists(),
            'No se puede eliminar: la especie tiene razas o análisis asociados.',
        );

        $especie->delete();

        return response()->json(['id' => $especie->id]);
    }

    public function updateRaza(Request $request, Raza $raza): JsonResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:100', Rule::unique('razas')->where('especie_id', $raza->especie_id)->ignore($raza->id)],
        ]);

        $raza->update($validated);

        return response()->json($raza);
    }

    public function destroyRaza(Raza $raza): JsonResponse
    {
        $this->bloquearSiEnUso(
            HistoriaClinica::where('raza_id', $raza->id)->exists(),
            'No se puede eliminar: la raza está usada en historias clínicas.',
        );

        $raza->delete();

        return response()->json(['id' => $raza->id]);
    }

    public function updateFuncionZootecnica(Request $request, FuncionZootecnica $funcionZootecnica): JsonResponse
    {
        $validated = $request->validate([
            'nombre' => [
                'required', 'string', 'max:150',
                Rule::unique('funcion_zootecnicas')->ignore($funcionZootecnica->id),
            ],
        ]);

        $funcionZootecnica->update($validated);

        return response()->json($this->funcionConEspecies($funcionZootecnica->load('especies:id')));
    }

    public function destroyFuncionZootecnica(FuncionZootecnica $funcionZootecnica): JsonResponse
    {
        $this->bloquearSiEnUso(
            HistoriaClinica::where('funcion_zootecnica_id', $funcionZootecnica->id)->exists(),
            'No se puede eliminar: la función está usada en historias clínicas.',
        );

        $funcionZootecnica->delete();

        return response()->json(['id' => $funcionZootecnica->id]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate($this->reglasHistoria($request));

        $this->validarTiposMuestraDelServicio($validated['muestras']);

        if (in_array($validated['edad_unidad'] ?? null, ['NR', 'NA'], true)) {
            $validated['edad_valor'] = null;
        }

        // La recepción es el momento del alta, con fecha y hora; no se toma
        // del navegador (el campo del formulario es de solo lectura).
        $validated['fecha_recepcion'] = now();

        $historia = DB::transaction(function () use ($validated) {
            // El ejercicio y el número de caso los asigna el modelo al crear.
            $historia = HistoriaClinica::create($validated);
            $this->guardarMuestras($historia, $validated['muestras']);

            return $historia;
        });

        $this->guardarRespuestas($historia, $validated['respuestas'] ?? []);

        return redirect()->route('historias-clinicas.index')
            ->with('success', 'Historia clínica creada.')
            ->with('numero_caso', $historia->numero_caso)
            ->with('historia_id', $historia->id);
    }

    public function show(Request $request, HistoriaClinica $historiaClinica): Response
    {
        $historiaClinica->load([
            'propietario',
            'direccion.municipio',
            'direccion.estado',
            'explotacion.municipio',
            'especie',
            'raza',
            'funcionZootecnica',
            'creadoPor',
            'muestras.servicio',
            'muestras.tiposMuestra:id,nombre',
            // Las fechas de realización y emisión y el resultado salen del
            // diagnóstico de cada análisis; un análisis sin diagnóstico no
            // los tiene. El resultado ya se guarda limpio de HTML peligroso.
            'muestras.diagnostico:id,muestra_id,estado,fecha_realizacion,fecha_emision,resultado,extras,created_by',
            'muestras.diagnostico.muestras',
            'muestras.diagnostico.creadoPor:id,name',
            'respuestas.pregunta',
        ]);

        // El botón para abrir la captura sólo aparece en los análisis que el
        // usuario podría abrir desde el listado de diagnósticos.
        $user = $request->user();
        $areaIds = DiagnosticosController::areaIdsDe($user);
        $historiaClinica->muestras->each(fn ($muestra) => $muestra->setAttribute(
            'puede_abrir_diagnostico',
            DiagnosticosController::puedeAbrir($user, $muestra, $areaIds),
        ));

        return Inertia::render('HistoriasClinicas/Show', [
            'historia' => $historiaClinica,
        ]);
    }

    public function cancel(HistoriaClinica $historiaClinica): RedirectResponse
    {
        $historiaClinica->update(['estado' => HistoriaClinica::ESTADO_CANCELADA]);

        return redirect()->route('historias-clinicas.index')->with('success', 'Historia clínica cancelada.');
    }

    public function ticket(Request $request, HistoriaClinica $historiaClinica): Response
    {
        return Inertia::render('HistoriasClinicas/Ticket', [
            'historia' => $historiaClinica->load([
                'propietario',
                'especie',
                'raza',
                'creadoPor',
                'muestras.servicio',
                'muestras.tiposMuestra:id,nombre',
            ]),
            'datosGenerales' => DatosGeneral::first(),
            // Sin el permiso de imprimir, el ticket se ve sólo como vista previa.
            'puedeImprimir' => $request->user()->tienePermisoGranular(ReporteResultadosController::PERMISO_IMPRIMIR),
        ]);
    }

    /**
     * Guarda las respuestas del cuestionario. Las claves llegan desde el
     * formulario, así que se filtran contra las preguntas vigentes; las
     * respuestas vacías no se registran.
     *
     * @param  array<int|string, string|null>  $respuestas
     */
    private function guardarRespuestas(HistoriaClinica $historia, array $respuestas): void
    {
        if ($respuestas === []) {
            return;
        }

        $vigentes = Pregunta::vigentes()->pluck('id')->all();

        $filas = collect($respuestas)
            ->only($vigentes)
            ->reject(fn ($valor) => $valor === null || trim((string) $valor) === '')
            ->map(fn ($valor, $preguntaId) => [
                'pregunta_id' => (int) $preguntaId,
                'respuesta' => trim((string) $valor),
            ])
            ->values()
            ->all();

        if ($filas !== []) {
            $historia->respuestas()->createMany($filas);
        }
    }

    /**
     * Actualiza los análisis que llegan con id, crea los nuevos y borra los
     * que se quitaron del formulario. Los análisis complementarios (creados
     * desde un diagnóstico) conservan su análisis de origen.
     *
     * @param  array<int, array<string, mixed>>  $muestras
     */
    private function sincronizarMuestras(HistoriaClinica $historia, array $muestras): void
    {
        $conservadas = collect($muestras)->pluck('id')->filter()->map(fn ($id) => (int) $id)->all();
        $historia->muestras()->whereNotIn('id', $conservadas)->delete();

        $existentes = $historia->muestras()->whereIn('id', $conservadas)->get()->keyBy('id');

        foreach ($muestras as $datos) {
            $muestra = filled($datos['id'] ?? null) ? $existentes->get((int) $datos['id']) : null;

            if (! $muestra) {
                $this->guardarMuestras($historia, [Arr::only($datos, ['servicio_id', 'cantidad', 'tipos_muestra', 'notas'])]);

                continue;
            }

            $tipos = collect($datos['tipos_muestra'] ?? [])->values();

            $muestra->update([
                ...Arr::only($datos, ['servicio_id', 'notas']),
                'cantidad' => $tipos->isEmpty() ? $datos['cantidad'] : $tipos->sum('cantidad'),
                'tipo_muestra_id' => $tipos->first()['id'] ?? null,
            ]);

            $muestra->tiposMuestra()->sync(
                $tipos->mapWithKeys(fn ($tipo, $orden) => [
                    $tipo['id'] => ['orden' => $orden, 'cantidad' => $tipo['cantidad']],
                ])->all()
            );
        }
    }

    /**
     * Un análisis que ya tiene diagnóstico no se puede quitar de la historia
     * ni cambiar por otro: se perderían sus resultados.
     *
     * @param  list<array<string, mixed>>  $muestras
     */
    private function validarMuestrasConDiagnostico(HistoriaClinica $historia, array $muestras): void
    {
        $conDiagnostico = $historia->muestras()->has('diagnostico')->with('servicio:id,clave')->get(['id', 'servicio_id']);
        $enviadas = collect($muestras)->filter(fn ($m) => filled($m['id'] ?? null))->keyBy(fn ($m) => (int) $m['id']);

        $errores = [];
        foreach ($conDiagnostico as $muestra) {
            $datos = $enviadas->get($muestra->id);
            if (! $datos) {
                $errores['muestras'] = "El análisis {$muestra->servicio?->clave} ya tiene diagnóstico y no se puede quitar.";
            } elseif ((int) $datos['servicio_id'] !== $muestra->servicio_id) {
                $indice = collect($muestras)->search(fn ($m) => (int) ($m['id'] ?? 0) === $muestra->id);
                $errores["muestras.{$indice}.servicio_id"] = 'Este análisis ya tiene diagnóstico; no se puede cambiar por otro.';
            }
        }

        if ($errores) {
            throw ValidationException::withMessages($errores);
        }
    }

    /**
     * Crea los análisis de la historia con sus tipos de muestra, cada uno con
     * su cantidad. La cantidad del análisis es la suma de todas, y el primer
     * tipo queda además en `tipo_muestra_id`, que es el que usa el diagnóstico.
     *
     * @param  array<int, array<string, mixed>>  $muestras
     */
    private function guardarMuestras(HistoriaClinica $historia, array $muestras): void
    {
        foreach ($muestras as $datos) {
            $tipos = collect($datos['tipos_muestra'] ?? [])->values();

            $muestra = $historia->muestras()->create([
                ...Arr::except($datos, 'tipos_muestra'),
                'cantidad' => $tipos->isEmpty() ? $datos['cantidad'] : $tipos->sum('cantidad'),
                'tipo_muestra_id' => $tipos->first()['id'] ?? null,
            ]);

            $muestra->tiposMuestra()->sync(
                $tipos->mapWithKeys(fn ($tipo, $orden) => [
                    $tipo['id'] => ['orden' => $orden, 'cantidad' => $tipo['cantidad']],
                ])->all()
            );
        }
    }

    public function edit(HistoriaClinica $historiaClinica): Response|RedirectResponse
    {
        if ($historiaClinica->estado === HistoriaClinica::ESTADO_CANCELADA) {
            return redirect()->route('historias-clinicas.index')->with('error', 'Una historia clínica cancelada no se puede editar.');
        }

        $historiaClinica->load([
            'muestras' => fn ($q) => $q->withExists('diagnostico as tiene_diagnostico'),
            'muestras.tiposMuestra:id',
            'respuestas',
        ]);

        return Inertia::render('HistoriasClinicas/Create', [
            ...$this->datosFormulario($historiaClinica->muestras->pluck('servicio_id')->filter()->unique()->values()->all()),
            'historia' => $historiaClinica,
        ]);
    }

    public function update(Request $request, HistoriaClinica $historiaClinica): RedirectResponse
    {
        abort_if($historiaClinica->estado === HistoriaClinica::ESTADO_CANCELADA, 403, 'Una historia clínica cancelada no se puede editar.');

        $validated = $request->validate([
            ...$this->reglasHistoria($request),
            'muestras.*.id' => [
                'nullable', 'integer', 'distinct',
                Rule::exists('muestras', 'id')->where('historia_clinica_id', $historiaClinica->id),
            ],
        ]);

        $this->validarTiposMuestraDelServicio($validated['muestras']);
        $this->validarMuestrasConDiagnostico($historiaClinica, $validated['muestras']);

        if (in_array($validated['edad_unidad'] ?? null, ['NR', 'NA'], true)) {
            $validated['edad_valor'] = null;
        }

        // El número de caso, el ejercicio y la fecha de recepción no cambian
        // al editar: se fijaron en el alta.
        unset($validated['fecha_recepcion']);

        DB::transaction(function () use ($historiaClinica, $validated) {
            $historiaClinica->update($validated);

            // Los análisis se sincronizan por id: borrar y recrear se llevaría
            // en cascada los diagnósticos (y resultados) ya capturados.
            $this->sincronizarMuestras($historiaClinica, $validated['muestras']);

            // Solo se reemplazan las respuestas de las preguntas vigentes; las
            // de preguntas ya desactivadas no aparecen en el formulario.
            $historiaClinica->respuestas()->whereIn('pregunta_id', Pregunta::vigentes()->pluck('id'))->delete();
            $this->guardarRespuestas($historiaClinica, $validated['respuestas'] ?? []);
        });

        return redirect()->route('historias-clinicas.index')->with('success', "Historia clínica {$historiaClinica->numero_caso} actualizada.");
    }

    /**
     * Reglas comunes al alta y la edición de una historia clínica.
     *
     * @return array<string, mixed>
     */
    private function reglasHistoria(Request $request): array
    {
        return [
            'propietario_id' => ['required', 'integer', 'exists:propietarios,id'],
            'direccion_id' => ['required', 'integer', 'exists:direcciones,id'],
            'explotacion_id' => ['nullable', 'integer', 'exists:explotaciones,id'],
            'fecha_recepcion' => ['nullable', 'date'],
            'fecha_muestra' => ['required', 'date'],
            'especie_id' => ['required', 'integer', 'exists:especies,id'],
            'raza_id' => ['required', 'integer', 'exists:razas,id'],
            // La función tiene que ser una de las de la especie elegida.
            'funcion_zootecnica_id' => [
                'required', 'integer',
                Rule::exists('especie_funcion_zootecnica', 'funcion_zootecnica_id')->where('especie_id', $request->integer('especie_id')),
            ],
            'sexo' => ['nullable', 'in:Hembra,Macho,Ambos,NA'],
            'edad_unidad' => ['nullable', 'in:Dias,Semanas,Meses,Años,NR,NA'],
            'edad_valor' => ['nullable', 'integer', 'min:0'],
            'animales_explotacion' => ['nullable', 'integer', 'min:0'],
            'animales_muertos' => ['nullable', 'integer', 'min:0'],
            'animales_enfermos' => ['nullable', 'integer', 'min:0'],
            'medico_muestra' => ['nullable', 'string', 'max:150'],
            'notas_adicionales' => ['nullable', 'string', 'max:512'],
            'muestras' => ['required', 'array', 'min:1'],
            'muestras.*.servicio_id' => ['required', 'integer', 'exists:servicios,id'],
            'muestras.*.cantidad' => ['required', 'integer', 'min:1'],
            'muestras.*.tipos_muestra' => ['nullable', 'array'],
            // La regla `distinct` compararía contra los tipos de todos los
            // análisis; la repetición se revisa por análisis en
            // validarTiposMuestraDelServicio().
            'muestras.*.tipos_muestra.*.id' => ['required', 'integer', 'exists:tipo_muestras,id'],
            'muestras.*.tipos_muestra.*.cantidad' => ['required', 'integer', 'min:1'],
            'muestras.*.notas' => ['nullable', 'string', 'max:1000'],
            'respuestas' => ['nullable', 'array'],
            'respuestas.*' => ['nullable', 'string', 'max:2000'],
        ];
    }

    public function destroy(HistoriaClinica $historiaClinica): RedirectResponse
    {
        $historiaClinica->delete();

        return redirect()->route('historias-clinicas.index')->with('success', 'Historia clínica eliminada.');
    }

    /**
     * Los tipos de muestra de cada análisis tienen que ser de los que se
     * eligieron para ese servicio en el catálogo de análisis, y no pueden
     * repetirse dentro del mismo análisis (en análisis distintos sí).
     *
     * @param  list<array<string, mixed>>  $muestras
     */
    private function validarTiposMuestraDelServicio(array $muestras): void
    {
        $permitidos = DB::table('servicio_tipo_muestra')
            ->whereIn('servicio_id', array_column($muestras, 'servicio_id'))
            ->get(['servicio_id', 'tipo_muestra_id'])
            ->groupBy('servicio_id')
            ->map(fn ($filas) => $filas->pluck('tipo_muestra_id')->all());

        $errores = [];
        foreach ($muestras as $i => $muestra) {
            $vistos = [];
            foreach ($muestra['tipos_muestra'] ?? [] as $j => $tipo) {
                $id = (int) $tipo['id'];
                if (! in_array($id, $permitidos->get($muestra['servicio_id'], []), false)) {
                    $errores["muestras.{$i}.tipos_muestra.{$j}.id"] = 'El tipo de muestra no corresponde al análisis seleccionado.';
                } elseif (in_array($id, $vistos, true)) {
                    $errores["muestras.{$i}.tipos_muestra.{$j}.id"] = 'Este tipo de muestra ya está en el análisis.';
                }
                $vistos[] = $id;
            }
        }

        if ($errores) {
            throw ValidationException::withMessages($errores);
        }
    }
}
