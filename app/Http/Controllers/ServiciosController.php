<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\EliminaSinAsociaciones;
use App\Http\Controllers\Concerns\ImprimeCatalogo;
use App\Models\Analista;
use App\Models\Area;
use App\Models\Categoria;
use App\Models\Metodo;
use App\Models\Norma;
use App\Models\Servicio;
use App\Models\TipoMuestra;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ServiciosController extends Controller
{
    use EliminaSinAsociaciones, ImprimeCatalogo;

    /**
     * Catálogos que se pueden ampliar desde el formulario del análisis.
     */
    private const CATALOGOS = [
        'metodo' => [Metodo::class, 'metodos'],
        'categoria' => [Categoria::class, 'categorias'],
        'tipo-muestra' => [TipoMuestra::class, 'tipo_muestras'],
        'area' => [Area::class, 'areas'],
        'analista' => [Analista::class, 'analistas'],
        'norma' => [Norma::class, 'normas'],
    ];

    public function index(Request $request): Response
    {
        $filtros = $this->filtros($request);
        $servicios = $this->listado($filtros)->paginate(15)->withQueryString();

        return Inertia::render('Catalogos/Servicios/Index', [
            'servicios' => $this->conBloqueos($servicios),
            'areas' => Area::orderBy('nombre')->get(['id', 'nombre']),
            'metodos' => Metodo::orderBy('nombre')->get(['id', 'nombre']),
            'filtros' => $filtros,
        ]);
    }

    /**
     * La lista entera, sin paginar, con los filtros que tenga el listado.
     */
    public function imprimir(Request $request): Response
    {
        $filtros = $this->filtros($request);

        return $this->hojaDeCatalogo(
            $request,
            'servicios',
            'Análisis',
            $this->listado($filtros),
            [
                'N°' => fn (Servicio $r) => $r->numero,
                'Clave' => fn (Servicio $r) => $r->clave,
                'Siglas' => fn (Servicio $r) => $r->siglas,
                'Descripción' => fn (Servicio $r) => $r->descripcion,
                'Método' => fn (Servicio $r) => $r->metodo?->nombre,
                'Área' => fn (Servicio $r) => $r->area?->nombre,
                'Status' => fn (Servicio $r) => $r->activo ? 'Activo' : 'Inactivo',
            ],
            [
                'Búsqueda' => $filtros['buscar'] ?? null,
                'Área' => filled($filtros['area_id'] ?? null) ? Area::find($filtros['area_id'])?->nombre : null,
                'Método' => filled($filtros['metodo_id'] ?? null) ? Metodo::find($filtros['metodo_id'])?->nombre : null,
                'Status' => ['activos' => 'Activos', 'inactivos' => 'Inactivos'][$filtros['estado']] ?? null,
            ],
            horizontal: true,
        );
    }

    private function filtros(Request $request): array
    {
        $filtros = $request->only(['buscar', 'area_id', 'metodo_id']);
        // Por defecto se muestran todos; 'activos' o 'inactivos' filtran.
        $filtros['estado'] = in_array($request->input('estado'), ['activos', 'inactivos', 'todos'], true)
            ? $request->input('estado')
            : 'todos';

        return $filtros;
    }

    /**
     * Consulta que comparten el listado y su hoja de impresión.
     */
    private function listado(array $filtros): Builder
    {
        return Servicio::with(['area', 'metodo'])
            ->when($filtros['buscar'] ?? null, function ($query, $buscar) {
                $query->where(function ($query) use ($buscar) {
                    $query->where('clave', 'like', "%{$buscar}%")
                        ->orWhere('siglas', 'like', "%{$buscar}%")
                        ->orWhere('descripcion', 'like', "%{$buscar}%");
                });
            })
            ->when($filtros['area_id'] ?? null, fn ($query, $areaId) => $query->where('area_id', $areaId))
            ->when($filtros['metodo_id'] ?? null, fn ($query, $metodoId) => $query->where('metodo_id', $metodoId))
            ->when($filtros['estado'] !== 'todos', fn ($query) => $query->where('activo', $filtros['estado'] === 'activos'))
            ->orderBy('clave');
    }

    public function create(): Response
    {
        return Inertia::render('Catalogos/Servicios/Create', [
            // Sólo informativo: el número definitivo se asigna al guardar.
            'siguienteNumero' => ((int) Servicio::max('numero')) + 1,
            ...$this->catalogos(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $datos = $this->validado($request);

        DB::transaction(function () use ($datos) {
            $servicio = Servicio::create($datos);
            $this->sincronizar($servicio, $datos);
        });

        return redirect()->route('servicios.index')->with('success', 'Análisis creado.');
    }

    public function show(Servicio $servicio): Response
    {
        return Inertia::render('Catalogos/Servicios/Show', [
            'servicio' => $servicio->load([
                'area:id,nombre', 'metodo:id,nombre', 'categoria:id,nombre', 'analista:id,nombre',
                'normas',
                'tiposMuestra' => fn ($q) => $q->orderBy('nombre'),
                'productos' => fn ($q) => $q->orderBy('nombre'),
            ]),
            ...$this->detalle($servicio),
        ]);
    }

    public function edit(Servicio $servicio): Response
    {
        $servicio->load(['normas:id', 'tiposMuestra:id']);

        return Inertia::render('Catalogos/Servicios/Edit', [
            'servicio' => $servicio,
            ...$this->catalogos($servicio),
        ]);
    }

    public function update(Request $request, Servicio $servicio): RedirectResponse
    {
        $datos = $this->validado($request, $servicio);

        DB::transaction(function () use ($servicio, $datos) {
            $servicio->update($datos);
            $this->sincronizar($servicio, $datos);
        });

        return redirect()->route('servicios.index')->with('success', 'Análisis actualizado.');
    }

    /**
     * Los análisis no se eliminan: se desactivan para conservar su historial
     * (muestras, productos, notas de pago) y dejan de ofrecerse en las
     * historias clínicas.
     */
    public function updateActivo(Request $request, Servicio $servicio): RedirectResponse
    {
        abort_unless($request->user()->puede('servicios', 'editar'), 403, 'No tiene permiso para realizar esta acción.');

        $servicio->update(['activo' => ! $servicio->activo]);

        return back()->with('success', $servicio->activo ? 'Análisis activado.' : 'Análisis desactivado.');
    }

    /**
     * Alta rápida de un registro de catálogo desde el formulario (vía axios).
     */
    public function storeCatalogo(Request $request, string $catalogo): JsonResponse
    {
        abort_unless(isset(self::CATALOGOS[$catalogo]), 404);

        [$modelo, $tabla] = self::CATALOGOS[$catalogo];

        $unico = Rule::unique($tabla, 'nombre');
        if ($catalogo === 'tipo-muestra') {
            $unico->whereNull('prueba_id');
        }

        // Se normaliza antes de validar para que la regla de unicidad compare
        // contra el valor que se guardará.
        $request->merge(['nombre' => $this->normalizarNombre($catalogo, $request->input('nombre'))]);

        $datos = $request->validate([
            'nombre' => ['required', 'string', 'max:150', $unico],
            ...$this->reglasDescripcion($catalogo),
        ]);

        $registro = $modelo::create($datos);

        return response()->json($this->comoOpcion($catalogo, $registro), 201);
    }

    /**
     * Catálogos de selección única que se pueden modificar y eliminar desde el
     * formulario, con la columna de servicios que los referencia.
     */
    private const CATALOGOS_EDITABLES = [
        'metodo' => 'metodo_id',
        'categoria' => 'categoria_id',
        'area' => 'area_id',
        'analista' => 'analista_id',
    ];

    /**
     * Las normas se pueden modificar (nombre y descripción) pero no eliminar
     * desde el formulario.
     */
    private const CATALOGOS_SOLO_MODIFICABLES = ['norma'];

    public function updateCatalogo(Request $request, string $catalogo, int $id): JsonResponse
    {
        abort_unless($request->user()->puede('servicios', 'editar'), 403, 'No tiene permiso para realizar esta acción.');
        abort_unless(in_array($catalogo, self::CATALOGOS_SOLO_MODIFICABLES, true) || isset(self::CATALOGOS_EDITABLES[$catalogo]), 404);
        [$modelo, $tabla] = self::CATALOGOS[$catalogo];
        $registro = $modelo::findOrFail($id);

        $request->merge(['nombre' => $this->normalizarNombre($catalogo, $request->input('nombre'))]);
        $datos = $request->validate([
            'nombre' => ['required', 'string', 'max:150', Rule::unique($tabla, 'nombre')->ignore($registro)],
            ...$this->reglasDescripcion($catalogo),
        ]);

        $registro->update($datos);

        return response()->json($this->comoOpcion($catalogo, $registro));
    }

    /**
     * Sólo se elimina si ningún análisis lo tiene asignado.
     */
    public function destroyCatalogo(Request $request, string $catalogo, int $id): JsonResponse
    {
        abort_unless($request->user()->puede('servicios', 'eliminar'), 403, 'No tiene permiso para realizar esta acción.');
        $registro = $this->registroEditable($catalogo, $id);

        $asignados = Servicio::where(self::CATALOGOS_EDITABLES[$catalogo], $registro->id)->count();
        abort_if(
            $asignados > 0,
            409,
            "No se puede eliminar \"{$registro->nombre}\": está asignado a {$asignados} análisis.",
        );

        $registro->delete();

        return response()->json(['id' => $registro->id]);
    }

    /**
     * Sólo se elimina si ningún registro importante lo usa (ver asociaciones() del modelo).
     */
    public function destroy(Servicio $servicio): RedirectResponse
    {
        return $this->eliminarSiEsPosible($servicio, "el análisis \"{$servicio->clave}\"", 'servicios.index', 'Análisis eliminado.');
    }

    private function registroEditable(string $catalogo, int $id): Model
    {
        abort_unless(isset(self::CATALOGOS_EDITABLES[$catalogo]), 404);

        [$modelo] = self::CATALOGOS[$catalogo];

        return $modelo::findOrFail($id);
    }

    /**
     * La norma lleva una descripción larga: es el texto que se imprime en el
     * reporte de resultados (p. ej. la leyenda de acreditación de la ema).
     */
    private function reglasDescripcion(string $catalogo): array
    {
        return $catalogo === 'norma'
            ? ['descripcion' => ['nullable', 'string', 'max:5000']]
            : [];
    }

    /**
     * Los catálogos se guardan en mayúsculas, salvo las normas: sus nombres
     * respetan la escritura oficial (p. ej. "ema BRUCELLA OVIS").
     */
    private function normalizarNombre(string $catalogo, mixed $nombre): string
    {
        $nombre = trim((string) $nombre);

        return $catalogo === 'norma' ? $nombre : mb_strtoupper($nombre);
    }

    private function comoOpcion(string $catalogo, Model $registro): array
    {
        return $registro->only($catalogo === 'norma' ? ['id', 'nombre', 'descripcion', 'activo'] : ['id', 'nombre']);
    }

    private function catalogos(?Servicio $servicio = null): array
    {
        // Sólo se ofrecen las normas activas, más las inactivas que el análisis
        // ya tenga asignadas para no perderlas al guardar.
        $asignadas = $servicio?->normas->pluck('id')->all() ?? [];

        return [
            'metodos' => Metodo::orderBy('nombre')->get(['id', 'nombre']),
            'categorias' => Categoria::orderBy('nombre')->get(['id', 'nombre']),
            'tiposMuestra' => TipoMuestra::general()->orderBy('nombre')->get(['id', 'nombre']),
            'areas' => Area::orderBy('nombre')->get(['id', 'nombre']),
            'analistas' => Analista::orderBy('nombre')->get(['id', 'nombre']),
            'normas' => Norma::where(fn ($query) => $query->where('activo', true)->orWhereIn('id', $asignadas))
                ->orderBy('nombre')
                ->get(['id', 'nombre', 'descripcion', 'activo']),
        ];
    }

    private function sincronizar(Servicio $servicio, array $datos): void
    {
        // El orden de la lista es el orden de impresión.
        $servicio->normas()->sync(collect($datos['normas'] ?? [])
            ->values()
            ->mapWithKeys(fn ($id, $i) => [$id => ['orden' => $i + 1]])
            ->all());
        $servicio->tiposMuestra()->sync($datos['tipos_muestra'] ?? []);
    }

    private function validado(Request $request, ?Servicio $servicio = null): array
    {
        return $request->validate([
            'clave' => ['required', 'string', 'max:20', Rule::unique('servicios')->ignore($servicio)],
            'siglas' => ['nullable', 'string', 'max:15'],
            'descripcion' => ['required', 'string', 'max:255'],
            'nombre_analisis' => ['nullable', 'string', 'max:255'],
            'metodo_id' => ['nullable', 'integer', 'exists:metodos,id'],
            'categoria_id' => ['nullable', 'integer', 'exists:categorias,id'],
            'area_id' => ['nullable', 'integer', 'exists:areas,id'],
            'analista_id' => ['nullable', 'integer', 'exists:analistas,id'],
            'referencias' => ['nullable', 'string', 'max:255'],
            'compuesto' => ['boolean'],
            'independiente' => ['boolean'],
            'activo' => ['boolean'],
            'normas' => ['array'],
            // Una norma inactiva sólo se acepta si el análisis ya la tenía asignada.
            'normas.*' => ['integer', 'distinct', Rule::exists('normas', 'id')->where(fn ($query) => $query
                ->where('activo', true)
                ->when($servicio, fn ($query) => $query->orWhereIn('id', $servicio->normas()->pluck('normas.id'))))],
            'tipos_muestra' => ['array'],
            'tipos_muestra.*' => ['integer', Rule::exists('tipo_muestras', 'id')->whereNull('prueba_id')],
        ]);
    }
}
