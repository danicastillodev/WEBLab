<?php

namespace App\Http\Controllers;

use App\Diagnosticos\Bloque;
use App\Diagnosticos\Bloques\InformacionAdicional;
use App\Diagnosticos\PerfilDiagnostico;
use App\Models\Area;
use App\Models\Diagnostico;
use App\Models\HistoriaClinica;
use App\Models\Muestra;
use App\Models\Servicio;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DiagnosticosController extends Controller
{
    /**
     * Permisos granulares que dan acceso al listado: no hay uno específico
     * de "consultar", así que basta con cualquiera del grupo Diagnósticos.
     */
    private const PERMISOS_LISTADO = [
        'diagnosticos.agregar',
        'diagnosticos.modificar',
        'diagnosticos.emitir',
        'diagnosticos.consultar_de_otros',
        'diagnosticos.modificar_emitidos',
        'diagnosticos.cancelar',
    ];

    /** Etiquetas de formato que se conservan en el resultado; todo lo demás se quita. */
    private const ETIQUETAS_RESULTADO = '<b><strong><i><em><u><ul><ol><li><p><br><div>';

    /**
     * Listado de los análisis (muestras) de las historias clínicas cuyo
     * análisis pertenece a alguna de las áreas asignadas al usuario. Los
     * administradores ven todas las áreas. Al entrar (sin el parámetro
     * estado) los filtros llegan vacíos pero se muestran sólo los análisis
     * pendientes (sin diagnóstico); con estado vacío se muestran todos.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless(self::puedeEntrar($user), 403);

        $areas = self::areasDe($user);
        $servicios = Servicio::whereIn('area_id', $areas->pluck('id'))
            ->orderBy('descripcion')
            ->get(['id', 'siglas', 'descripcion', 'area_id']);

        $filtros = [
            'area_id' => (string) $request->input('area_id', ''),
            'estado' => (string) $request->input('estado', ''),
            'numero_caso' => (string) $request->input('numero_caso', ''),
            'servicio_id' => (string) $request->input('servicio_id', ''),
            'fecha_desde' => (string) $request->input('fecha_desde', ''),
            'fecha_hasta' => (string) $request->input('fecha_hasta', ''),
        ];

        // El DatePickerInput envía las fechas como aaaa/mm/dd; una fecha que
        // no tenga ese formato se ignora.
        $fechaDesde = $this->fechaFiltro($filtros['fecha_desde']);
        $fechaHasta = $this->fechaFiltro($filtros['fecha_hasta']);

        // Estado y análisis vienen de un desplegable: un valor fuera de lo
        // permitido se ignora en vez de filtrar por algo que no existe (o de
        // dejar ver un análisis de un área que no es del usuario).
        if (! in_array($filtros['estado'], Diagnostico::ESTADOS, true)) {
            $filtros['estado'] = '';
        }
        if (! $servicios->contains('id', (int) $filtros['servicio_id'])) {
            $filtros['servicio_id'] = '';
        }
        // Con una sola área el filtro no se ofrece.
        if ($areas->count() < 2 || ! $areas->contains('id', (int) $filtros['area_id'])) {
            $filtros['area_id'] = '';
        }

        $inicio = ! $request->has('estado');
        $estado = $inicio ? Diagnostico::ESTADO_PENDIENTE : $filtros['estado'];

        $analisis = Muestra::query()
            ->with([
                'historiaClinica:id,numero_caso,fecha_recepcion',
                'servicio:id,siglas,descripcion,area_id',
                'servicio.area:id,nombre',
                'diagnostico:id,muestra_id,estado,fecha_realizacion,fecha_emision,created_by',
                'diagnostico.creadoPor:id,name',
                // Un complementario dice de qué necropsia salió.
                'origen:id,servicio_id',
                'origen.servicio:id,siglas',
            ])
            ->whereIn('servicio_id', $servicios->pluck('id'))
            ->when($filtros['servicio_id'] !== '', fn ($q) => $q->where('servicio_id', (int) $filtros['servicio_id']))
            ->when($filtros['area_id'] !== '', fn ($q) => $q->whereIn(
                'servicio_id',
                $servicios->where('area_id', (int) $filtros['area_id'])->pluck('id'),
            ))
            // Los análisis de una historia cancelada ya no se trabajan.
            ->whereHas('historiaClinica', fn (Builder $h) => $h
                ->where('estado', '!=', HistoriaClinica::ESTADO_CANCELADA)
                ->when(filled($filtros['numero_caso']), fn ($q) => $q->where('numero_caso', (int) $filtros['numero_caso']))
                ->when($fechaDesde, fn ($q) => $q->whereDate('fecha_recepcion', '>=', $fechaDesde))
                ->when($fechaHasta, fn ($q) => $q->whereDate('fecha_recepcion', '<=', $fechaHasta)))
            ->when($estado === Diagnostico::ESTADO_PENDIENTE, fn ($q) => $q->whereDoesntHave('diagnostico'))
            ->when(! in_array($estado, ['', Diagnostico::ESTADO_PENDIENTE], true), fn ($q) => $q
                ->whereHas('diagnostico', fn ($d) => $d->where('estado', $estado)))
            ->orderByDesc(
                HistoriaClinica::select('fecha_recepcion')->whereColumn('historias_clinicas.id', 'muestras.historia_clinica_id')
            )
            ->orderBy('muestras.id')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Diagnosticos/Index', [
            'analisis' => $analisis,
            'filtros' => $filtros,
            // Recién entrado: filtros vacíos, pero sólo pendientes.
            'soloPendientes' => $inicio,
            'tieneAreas' => $areas->isNotEmpty(),
            'areas' => $areas,
            'servicios' => $servicios,
        ]);
    }

    /**
     * Pantalla de captura del diagnóstico de un análisis: los datos de la
     * historia clínica de sólo lectura y, debajo, el diagnóstico (nuevo o el
     * que ya tenga).
     */
    public function edit(Request $request, Muestra $muestra): Response
    {
        $user = $request->user();
        $this->autorizarAnalisis($user, $muestra);

        $muestra->load([
            'historiaClinica:id,numero_caso,fecha_recepcion,fecha_muestra,especie_id,notas_adicionales',
            'historiaClinica.especie:id,nombre',
            'servicio:id,siglas,descripcion,area_id',
            'servicio.area:id,perfil_diagnostico',
            'tipoMuestra:id,nombre',
            'tiposMuestra:id,nombre',
            'diagnostico.muestras',
            'diagnostico.creadoPor:id,name',
            'diagnostico.cancelacionesEmision.usuario:id,name',
            'origen:id,servicio_id',
            'origen.servicio:id,siglas,descripcion',
        ]);

        $diagnostico = $muestra->diagnostico;
        $perfil = $this->perfilDe($muestra);
        $necropsia = (bool) $muestra->servicio?->esNecropsia();

        return Inertia::render('Diagnosticos/Captura', [
            'analisis' => $muestra,
            'diagnostico' => $diagnostico,
            // Particularidades del área: cada bloque se pinta con el
            // componente de la misma clave en Pages/Diagnosticos/Bloques.
            'perfil' => [
                'clave' => $perfil->value,
                'cuentaIdentificadores' => $perfil->cuentaIdentificadores(),
                'bloques' => array_map(fn (Bloque $bloque) => [
                    'clave' => $bloque->clave(),
                    'props' => (object) $bloque->props($muestra, $diagnostico),
                    'valor' => (object) $bloque->valor($diagnostico),
                ], $perfil->bloques()),
            ],
            'resultados' => Diagnostico::RESULTADOS,
            // En una necropsia el resultado de cada muestra es opcional y se
            // agregan análisis complementarios para otras áreas.
            'necropsia' => $necropsia,
            'complementarios' => $necropsia ? $this->complementariosDe($muestra) : [],
            'serviciosComplementarios' => $necropsia ? $this->serviciosComplementarios() : [],
            'maximoResultado' => Diagnostico::MAXIMO_RESULTADO,
            'permisos' => [
                'guardar' => $this->puedeGuardar($user, $diagnostico),
                'emitir' => $this->puedeEmitir($user, $diagnostico),
                'cancelar' => $this->puedeCancelar($user, $diagnostico),
                'cancelarEmision' => $this->puedeCancelarEmision($user, $diagnostico),
                'archivos' => $this->puedeModificarArchivos($user, $diagnostico),
            ],
        ]);
    }

    /**
     * Guarda el diagnóstico. Con accion=guardar queda en proceso; con
     * accion=emitir se guarda y se emite.
     */
    public function guardar(Request $request, Muestra $muestra): RedirectResponse
    {
        $user = $request->user();
        $this->autorizarAnalisis($user, $muestra);

        $diagnostico = $muestra->diagnostico;
        $emitir = $request->input('accion') === 'emitir';

        abort_unless($emitir ? $this->puedeEmitir($user, $diagnostico) : $this->puedeGuardar($user, $diagnostico), 403);

        $perfil = $this->perfilDe($muestra);
        $bloques = $perfil->bloques();
        $validated = $this->validarDiagnostico($request, $muestra, $emitir, $perfil, $bloques);

        DB::transaction(function () use ($muestra, $diagnostico, $validated, $emitir, $user, $bloques) {
            $this->crearComplementarios($muestra, $validated['complementarios']);

            $diagnostico ??= new Diagnostico(['muestra_id' => $muestra->id, 'created_by' => $user->id]);

            $diagnostico->fill([
                'fecha_realizacion' => $validated['fecha_realizacion'],
                'resultado' => $validated['resultado'],
                'estado' => $emitir ? Diagnostico::ESTADO_EMITIDO : Diagnostico::ESTADO_EN_PROCESO,
                'fecha_emision' => $emitir ? now() : null,
                'emitido_por' => $emitir ? $user->id : null,
            ])->save();

            $diagnostico->muestras()->delete();
            $diagnostico->muestras()->createMany($validated['muestras']);

            foreach ($bloques as $bloque) {
                $bloque->guardar($diagnostico, $validated['extras'][$bloque->clave()] ?? []);
            }

            $muestra->historiaClinica->actualizarEstadoPorDiagnosticos();
        });

        // Emitido, el análisis queda terminado y se vuelve al listado; guardado
        // (en proceso) se sigue en la captura.
        if ($emitir) {
            return redirect()->route('diagnosticos.index')->with('success', 'Diagnóstico emitido.');
        }

        return redirect()->route('diagnosticos.edit', $muestra)->with('success', 'Diagnóstico guardado.');
    }

    /**
     * Cancela el análisis. Se puede cancelar aunque todavía no tenga
     * diagnóstico capturado.
     */
    public function cancelar(Request $request, Muestra $muestra): RedirectResponse
    {
        $user = $request->user();
        $this->autorizarAnalisis($user, $muestra);

        $diagnostico = $muestra->diagnostico;
        abort_unless($this->puedeCancelar($user, $diagnostico), 403);

        DB::transaction(function () use ($muestra, $diagnostico, $user) {
            if ($diagnostico) {
                $diagnostico->update(['estado' => Diagnostico::ESTADO_CANCELADO]);
            } else {
                Diagnostico::create([
                    'muestra_id' => $muestra->id,
                    'estado' => Diagnostico::ESTADO_CANCELADO,
                    'created_by' => $user->id,
                ]);
            }

            // Cancelar el último pendiente puede dejar la historia concluida.
            $muestra->historiaClinica->actualizarEstadoPorDiagnosticos();
        });

        return redirect()->route('diagnosticos.index')->with('success', 'Análisis cancelado.');
    }

    /**
     * Sólo un administrador: el diagnóstico emitido vuelve a estar en proceso
     * para corregirlo y emitirlo otra vez. Mientras tanto el QR de la hoja ya
     * impresa no lo valida, y la historia deja de estar concluida.
     */
    public function cancelarEmision(Request $request, Muestra $muestra): RedirectResponse
    {
        $user = $request->user();
        $this->autorizarAnalisis($user, $muestra);

        $diagnostico = $muestra->diagnostico;
        abort_unless($this->puedeCancelarEmision($user, $diagnostico), 403);

        DB::transaction(function () use ($muestra, $diagnostico, $user) {
            $diagnostico->cancelacionesEmision()->create([
                'user_id' => $user->id,
                'fecha_emision' => $diagnostico->fecha_emision,
            ]);

            $diagnostico->update([
                'estado' => Diagnostico::ESTADO_EN_PROCESO,
                'fecha_emision' => null,
            ]);

            $muestra->historiaClinica->actualizarEstadoPorDiagnosticos();
        });

        return redirect()->route('diagnosticos.edit', $muestra)->with('success', 'Emisión cancelada; el diagnóstico quedó en proceso.');
    }

    /**
     * Muestra un archivo de la información adicional del diagnóstico en el
     * navegador (PDF, imágenes, texto) o lo descarga con ?descargar=1, con
     * el mismo acceso que la captura. Los que el navegador no sabe mostrar
     * (Word, Excel) se descargan de todos modos.
     */
    public function archivo(Request $request, Muestra $muestra, string $archivo): StreamedResponse
    {
        $this->autorizarAnalisis($request->user(), $muestra);

        $registro = collect((new InformacionAdicional)->archivos($muestra->diagnostico))->firstWhere('id', $archivo);
        abort_unless($registro && Storage::disk(InformacionAdicional::DISCO)->exists($registro['ruta']), 404);

        $disposicion = $request->boolean('descargar') ? 'attachment' : 'inline';

        return Storage::disk(InformacionAdicional::DISCO)->response($registro['ruta'], $registro['nombre'], [], $disposicion);
    }

    /**
     * Cambia sólo los archivos de la información adicional de un diagnóstico
     * ya guardado o emitido, sin tocar lo demás: así se corrigen aunque el
     * usuario no pueda modificar el diagnóstico (ej. ya emitido).
     */
    public function guardarArchivos(Request $request, Muestra $muestra): RedirectResponse
    {
        $user = $request->user();
        $this->autorizarAnalisis($user, $muestra);

        $diagnostico = $muestra->diagnostico;
        abort_unless($this->puedeModificarArchivos($user, $diagnostico), 403);

        $bloque = collect($this->perfilDe($muestra)->bloques())
            ->first(fn (Bloque $b) => $b instanceof InformacionAdicional);
        abort_unless($bloque, 404);

        $validated = $request->validate(
            collect($bloque->reglas(false, $muestra))
                ->mapWithKeys(fn ($reglas, $campo) => ["extras.{$bloque->clave()}.{$campo}" => $reglas])
                ->all(),
            $this->mensajesDe([$bloque]),
        );

        DB::transaction(fn () => $bloque->guardar($diagnostico, $validated['extras'][$bloque->clave()] ?? []));

        return redirect()->route('diagnosticos.edit', $muestra)->with('success', 'Archivos actualizados.');
    }

    /**
     * Mensajes propios de los bloques, con el prefijo extras.{clave}.
     *
     * @param  list<Bloque>  $bloques
     * @return array<string, string>
     */
    private function mensajesDe(array $bloques): array
    {
        return collect($bloques)
            ->flatMap(fn (Bloque $bloque) => collect($bloque->mensajes())
                ->mapWithKeys(fn ($mensaje, $regla) => ["extras.{$bloque->clave()}.{$regla}" => $mensaje]))
            ->all();
    }

    /** El perfil de captura del área del análisis; sin área, el general. */
    private function perfilDe(Muestra $muestra): PerfilDiagnostico
    {
        return $muestra->servicio?->area?->perfil_diagnostico ?? PerfilDiagnostico::General;
    }

    /**
     * @param  list<Bloque>  $bloques
     * @return array{fecha_realizacion: string, resultado: ?string, muestras: list<array<string, mixed>>, extras: array<string, array<string, mixed>>}
     */
    private function validarDiagnostico(Request $request, Muestra $muestra, bool $emitir, PerfilDiagnostico $perfil, array $bloques): array
    {
        // El DatePickerInput envía las fechas como aaaa/mm/dd.
        $request->merge(['fecha_realizacion' => str_replace('/', '-', (string) $request->input('fecha_realizacion'))]);

        // Con archivos el formulario llega como multipart, que no manda los
        // arreglos vacíos: sin muestras, "muestras" ni siquiera aparece.
        $request->mergeIfMissing(['muestras' => []]);

        $fechaToma = $muestra->historiaClinica?->fecha_muestra;
        $necropsia = (bool) $muestra->servicio?->esNecropsia();

        $validated = $request->validate([
            'fecha_realizacion' => array_filter([
                'required', 'date',
                $fechaToma ? 'after_or_equal:'.Carbon::parse($fechaToma)->toDateString() : null,
            ]),
            'muestras' => [$emitir && $perfil->requiereMuestras() ? 'required' : 'present', 'array'],
            'muestras.*.cantidad' => ['required', 'integer', 'min:1'],
            'muestras.*.identificacion' => ['required', 'string', 'max:150'],
            // En una necropsia no hace falta decir positivo, negativo, etc.
            'muestras.*.resultado' => [$necropsia ? 'nullable' : 'required', Rule::in(Diagnostico::RESULTADOS)],
            'muestras.*.aretes' => ['nullable', 'string', 'max:15000'],
            // Tope del HTML para no guardar basura; el límite real (16,000) es
            // sobre el texto sin formato y se revisa abajo.
            'resultado' => ['nullable', 'string', 'max:100000'],
            // Análisis complementarios nuevos; sólo en una necropsia.
            'complementarios' => [$necropsia ? 'nullable' : 'prohibited', 'array'],
            'complementarios.*.servicio_id' => ['required', 'integer', Rule::exists('servicios', 'id')->where('activo', true)],
            'complementarios.*.cantidad' => ['required', 'integer', 'min:1'],
            'complementarios.*.tipo_muestra_id' => ['nullable', 'integer', 'exists:tipo_muestras,id'],
            'complementarios.*.notas' => ['nullable', 'string', 'max:1000'],
            // Cada bloque del perfil valida lo suyo bajo extras.{clave}.
            ...collect($bloques)
                ->flatMap(fn (Bloque $bloque) => collect($bloque->reglas($emitir, $muestra))
                    ->mapWithKeys(fn ($reglas, $campo) => ["extras.{$bloque->clave()}.{$campo}" => $reglas]))
                ->all(),
        ], [
            'fecha_realizacion.after_or_equal' => 'La fecha de realización no puede ser anterior a la fecha de toma.',
            'muestras.required' => 'Captura al menos una muestra antes de emitir.',
            'muestras.*.cantidad.min' => 'La cantidad debe ser al menos 1.',
            'muestras.*.identificacion.required' => 'Falta el tipo.',
            'muestras.*.resultado.required' => 'Elige el resultado.',
            'muestras.*.aretes.max' => 'Los identificadores no pueden pasar de :max caracteres.',
            'complementarios.*.servicio_id.required' => 'Elige el análisis complementario.',
            'complementarios.*.servicio_id.exists' => 'El análisis complementario no existe o está inactivo.',
            'complementarios.*.cantidad.required' => 'Falta la cantidad del análisis complementario.',
            'complementarios.*.cantidad.min' => 'La cantidad debe ser al menos 1.',
            ...$this->mensajesDe($bloques),
        ]);

        $total = collect($validated['muestras'])->sum('cantidad');
        if ($total > $muestra->cantidad) {
            throw ValidationException::withMessages([
                'muestras' => "Se capturaron {$total} muestras y la historia clínica sólo trae {$muestra->cantidad}.",
            ]);
        }

        // En Brucelosis, si se capturan aretes, tiene que haber uno por
        // muestra de la fila; en las demás áreas son texto libre.
        $erroresAretes = collect($perfil->cuentaIdentificadores() ? $validated['muestras'] : [])
            ->map(fn ($m, $i) => [$i, count($this->aretes($m['aretes'] ?? null)), (int) $m['cantidad']])
            ->filter(fn ($fila) => $fila[1] > 0 && $fila[1] !== $fila[2])
            ->mapWithKeys(fn ($fila) => [
                "muestras.{$fila[0]}.aretes" => "Se capturaron {$fila[1]} identificadores para {$fila[2]} muestras.",
            ]);
        if ($erroresAretes->isNotEmpty()) {
            throw ValidationException::withMessages($erroresAretes->all());
        }

        $complementarios = array_values($validated['complementarios'] ?? []);
        $this->validarTiposComplementarios($complementarios);

        $resultado = $this->limpiarResultado($validated['resultado'] ?? null);

        // Sin muestras, lo único que dice qué se encontró es el texto.
        if ($emitir && $resultado === null && $validated['muestras'] === []) {
            throw ValidationException::withMessages([
                'resultado' => 'Captura el resultado o al menos una muestra antes de emitir.',
            ]);
        }

        if ($resultado !== null && mb_strlen($this->textoPlano($resultado)) > Diagnostico::MAXIMO_RESULTADO) {
            throw ValidationException::withMessages([
                'resultado' => 'El resultado no puede pasar de '.Diagnostico::MAXIMO_RESULTADO.' caracteres.',
            ]);
        }

        return [
            'fecha_realizacion' => $validated['fecha_realizacion'],
            'resultado' => $resultado,
            'muestras' => collect($validated['muestras'])
                ->map(fn ($m) => [
                    'cantidad' => (int) $m['cantidad'],
                    'identificacion' => $m['identificacion'],
                    'resultado' => $m['resultado'] ?? null,
                    'aretes' => $m['aretes'] ?? null,
                ])
                ->values()
                ->all(),
            'extras' => $validated['extras'] ?? [],
            'complementarios' => $complementarios,
        ];
    }

    /**
     * El tipo de muestra de un complementario tiene que ser de los que se
     * eligieron para su servicio en el catálogo de análisis.
     *
     * @param  list<array<string, mixed>>  $complementarios
     */
    private function validarTiposComplementarios(array $complementarios): void
    {
        $permitidos = DB::table('servicio_tipo_muestra')
            ->whereIn('servicio_id', array_column($complementarios, 'servicio_id'))
            ->get(['servicio_id', 'tipo_muestra_id'])
            ->groupBy('servicio_id');

        $errores = [];
        foreach ($complementarios as $i => $c) {
            $tipo = $c['tipo_muestra_id'] ?? null;
            if ($tipo && ! ($permitidos[$c['servicio_id']] ?? collect())->contains('tipo_muestra_id', (int) $tipo)) {
                $errores["complementarios.{$i}.tipo_muestra_id"] = 'El tipo de muestra no corresponde al análisis complementario.';
            }
        }

        if ($errores !== []) {
            throw ValidationException::withMessages($errores);
        }
    }

    /**
     * Da de alta los análisis complementarios en la misma historia clínica,
     * ligados a la necropsia. Quedan pendientes para el área de su servicio.
     *
     * @param  list<array<string, mixed>>  $complementarios
     */
    private function crearComplementarios(Muestra $muestra, array $complementarios): void
    {
        foreach ($complementarios as $c) {
            $tipo = $c['tipo_muestra_id'] ?? null;

            $nuevo = $muestra->historiaClinica->muestras()->create([
                'muestra_origen_id' => $muestra->id,
                'servicio_id' => $c['servicio_id'],
                'cantidad' => $c['cantidad'],
                'tipo_muestra_id' => $tipo,
                'notas' => $c['notas'] ?? null,
            ]);

            if ($tipo) {
                $nuevo->tiposMuestra()->sync([$tipo => ['orden' => 0, 'cantidad' => $c['cantidad']]]);
            }
        }
    }

    /**
     * Quita un análisis complementario que todavía no se trabaja (sin
     * diagnóstico) ni se ha facturado.
     */
    public function quitarComplementario(Request $request, Muestra $muestra, Muestra $complementario): RedirectResponse
    {
        $user = $request->user();
        $this->autorizarAnalisis($user, $muestra);
        abort_unless($complementario->muestra_origen_id === $muestra->id, 404);

        $diagnostico = $muestra->diagnostico;
        abort_unless($this->puedeGuardar($user, $diagnostico) || $this->puedeEmitir($user, $diagnostico), 403);

        if ($complementario->diagnostico()->exists()) {
            return back()->with('error', 'El análisis complementario ya se está trabajando; cancélalo desde su captura.');
        }
        if (DB::table('nota_pago_conceptos')->where('muestra_id', $complementario->id)->exists()) {
            return back()->with('error', 'El análisis complementario ya está en una nota de pago.');
        }

        DB::transaction(function () use ($muestra, $complementario) {
            $complementario->delete();
            $muestra->historiaClinica->actualizarEstadoPorDiagnosticos();
        });

        return redirect()->route('diagnosticos.edit', $muestra)->with('success', 'Análisis complementario quitado.');
    }

    /**
     * Complementarios ya agregados a la necropsia, con su estado. De los
     * emitidos viene también el resultado, para consultarlo desde aquí; de
     * los que siguen en proceso, sólo el estado.
     */
    private function complementariosDe(Muestra $muestra): Collection
    {
        return $muestra->complementarios()
            ->with([
                'servicio:id,siglas,descripcion,area_id',
                'servicio.area:id,nombre',
                'tiposMuestra:id,nombre',
                'tipoMuestra:id,nombre',
                'diagnostico:id,muestra_id,estado,fecha_realizacion,fecha_emision,resultado,extras,emitido_por',
                'diagnostico.muestras',
                'diagnostico.emisor:id,name',
            ])
            ->orderBy('id')
            ->get(['id', 'muestra_origen_id', 'servicio_id', 'cantidad', 'tipo_muestra_id', 'notas'])
            ->each(function (Muestra $complementario) {
                $diagnostico = $complementario->diagnostico;
                if ($diagnostico && $diagnostico->estado !== Diagnostico::ESTADO_EMITIDO) {
                    $diagnostico->setRelations([])
                        ->makeHidden(['fecha_realizacion', 'fecha_emision', 'resultado', 'extras', 'emitido_por']);
                }
            });
    }

    /**
     * Servicios activos que se pueden pedir como complementarios (todos
     * menos las necropsias), cada uno con sus tipos de muestra del catálogo.
     */
    private function serviciosComplementarios(): Collection
    {
        return Servicio::where('activo', true)
            ->with([
                'area:id,nombre',
                'tiposMuestra' => fn ($q) => $q->orderBy('nombre')->select('tipo_muestras.id', 'tipo_muestras.nombre'),
            ])
            ->orderBy('descripcion')
            ->get(['id', 'siglas', 'descripcion', 'area_id'])
            ->reject(fn (Servicio $s) => $s->esNecropsia())
            ->values();
    }

    /**
     * El resultado llega como HTML del editor: se conservan sólo las
     * etiquetas de formato y se les quitan los atributos (estilos, eventos).
     */
    private function limpiarResultado(?string $html): ?string
    {
        if ($html === null) {
            return null;
        }

        $limpio = strip_tags($html, self::ETIQUETAS_RESULTADO);
        $limpio = preg_replace('/<(\w+)\b[^>]*>/', '<$1>', $limpio);

        return trim($this->textoPlano($limpio)) === '' ? null : $limpio;
    }

    /**
     * Aretes de una fila, separados por espacios, comas o punto y coma.
     *
     * @return list<string>
     */
    private function aretes(?string $aretes): array
    {
        return preg_split('/[\s,;]+/', (string) $aretes, -1, PREG_SPLIT_NO_EMPTY);
    }

    private function textoPlano(string $html): string
    {
        return html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8');
    }

    /** "2026/10/29" o "2026-10-29" → "2026-10-29"; cualquier otra cosa → null. */
    private function fechaFiltro(string $valor): ?string
    {
        $fecha = str_replace('/', '-', $valor);

        return preg_match('/^\d{4}-\d{2}-\d{2}$/', $fecha) ? $fecha : null;
    }

    private static function puedeEntrar(User $user): bool
    {
        return collect(self::PERMISOS_LISTADO)->contains(fn ($clave) => $user->tienePermisoGranular($clave));
    }

    /**
     * El análisis tiene que ser de un área del usuario, y un diagnóstico
     * capturado por otro sólo se abre con "consultar de otros".
     */
    private function autorizarAnalisis(User $user, Muestra $muestra): void
    {
        abort_unless(self::puedeAbrir($user, $muestra), 403);
    }

    /**
     * Si el usuario puede abrir la captura del análisis. $areaIds evita
     * consultar las áreas del usuario una vez por análisis.
     *
     * @param  Collection<int, int>|null  $areaIds
     */
    public static function puedeAbrir(User $user, Muestra $muestra, ?Collection $areaIds = null): bool
    {
        if (! self::puedeEntrar($user)) {
            return false;
        }

        $areaId = $muestra->servicio?->area_id;
        if (! $areaId || ! ($areaIds ?? self::areaIdsDe($user))->contains($areaId)) {
            return false;
        }

        $creadoPor = $muestra->diagnostico?->created_by;

        return ! $creadoPor || $creadoPor === $user->id || $user->tienePermisoGranular('diagnosticos.consultar_de_otros');
    }

    /** @return Collection<int, int> */
    public static function areaIdsDe(User $user): Collection
    {
        return self::areasDe($user)->pluck('id');
    }

    /**
     * En proceso, quien lo capturó con "agregar" lo sigue guardando las veces
     * que haga falta hasta emitirlo; el de otro usuario requiere "modificar".
     */
    private function puedeGuardar(User $user, ?Diagnostico $diagnostico): bool
    {
        return match ($diagnostico?->estado) {
            null => $user->tienePermisoGranular('diagnosticos.agregar'),
            Diagnostico::ESTADO_EN_PROCESO => $user->tienePermisoGranular('diagnosticos.modificar')
                || ($diagnostico->created_by === $user->id && $user->tienePermisoGranular('diagnosticos.agregar')),
            Diagnostico::ESTADO_EMITIDO => $user->tienePermisoGranular('diagnosticos.modificar_emitidos'),
            default => false,
        };
    }

    private function puedeEmitir(User $user, ?Diagnostico $diagnostico): bool
    {
        return $user->tienePermisoGranular('diagnosticos.emitir') && match ($diagnostico?->estado) {
            Diagnostico::ESTADO_CANCELADO => false,
            Diagnostico::ESTADO_EMITIDO => $user->tienePermisoGranular('diagnosticos.modificar_emitidos'),
            default => true,
        };
    }

    /**
     * Los archivos de un diagnóstico guardado o emitido los cambia cualquiera
     * que capture diagnósticos, aunque no pueda modificar el diagnóstico.
     */
    private function puedeModificarArchivos(User $user, ?Diagnostico $diagnostico): bool
    {
        return in_array($diagnostico?->estado, [Diagnostico::ESTADO_EN_PROCESO, Diagnostico::ESTADO_EMITIDO], true)
            && collect(['diagnosticos.agregar', 'diagnosticos.modificar', 'diagnosticos.emitir', 'diagnosticos.modificar_emitidos'])
                ->contains(fn ($clave) => $user->tienePermisoGranular($clave));
    }

    private function puedeCancelarEmision(User $user, ?Diagnostico $diagnostico): bool
    {
        return $user->es_admin && $diagnostico?->estado === Diagnostico::ESTADO_EMITIDO;
    }

    private function puedeCancelar(User $user, ?Diagnostico $diagnostico): bool
    {
        return $user->tienePermisoGranular('diagnosticos.cancelar')
            && $diagnostico?->estado !== Diagnostico::ESTADO_CANCELADO;
    }

    /**
     * Áreas cuyos análisis puede ver el usuario: las que tiene asignadas, o
     * todas si es administrador.
     */
    private static function areasDe(User $user)
    {
        $query = $user->es_admin ? Area::query() : $user->areas();

        return $query->orderBy('nombre')->get(['areas.id', 'areas.nombre']);
    }
}
