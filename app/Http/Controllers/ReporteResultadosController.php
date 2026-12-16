<?php

namespace App\Http\Controllers;

use App\Diagnosticos\Bloques\InformacionAdicional;
use App\Models\DatosGeneral;
use App\Models\Diagnostico;
use App\Models\HistoriaClinica;
use App\Models\Muestra;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Hoja de resultados (formato F070) de una historia clínica. Se imprime por
 * análisis: primero una pantalla con todos los análisis, su estado y cuántas
 * veces se ha impreso cada uno; de ahí se abre la vista previa de cada
 * análisis emitido y, desde ella, se imprime (y se cuenta la impresión).
 */
class ReporteResultadosController extends Controller
{
    /**
     * Imprimir resultados (y el ticket) es un permiso aparte de ver las
     * historias: sin él se llega hasta la vista previa.
     */
    public const PERMISO_IMPRIMIR = 'historias-clinicas.imprimir_resultado';

    /** Volver a imprimir la hoja de un análisis que ya se imprimió es otro permiso. */
    public const PERMISO_REIMPRIMIR = 'historias-clinicas.reimprimir_resultado';

    /** Pantalla con los análisis de la historia para elegir cuál imprimir. */
    public function index(HistoriaClinica $historiaClinica): Response
    {
        $historiaClinica->load([
            'propietario:id,nombre,apellidos',
            'muestras' => fn ($q) => $q->orderBy('id'),
            'muestras.servicio:id,clave,siglas,descripcion',
            'muestras.diagnostico:id,muestra_id,estado,fecha_emision,impresiones',
        ]);

        return Inertia::render('HistoriasClinicas/ResultadosAnalisis', [
            'historia' => $historiaClinica->only(['id', 'numero_caso', 'propietario']),
            'analisis' => $historiaClinica->muestras->map(fn (Muestra $m) => [
                'id' => $m->id,
                'clave' => $m->servicio?->clave,
                'descripcion' => $m->servicio?->descripcion,
                'cantidad' => $m->cantidad,
                // Sin diagnóstico, el análisis está pendiente.
                'estado' => $m->diagnostico?->estado ?? Diagnostico::ESTADO_PENDIENTE,
                'fecha_emision' => $m->diagnostico?->fecha_emision,
                'impresiones' => $m->diagnostico?->impresiones ?? 0,
            ]),
        ]);
    }

    /**
     * Vista previa de la hoja de un análisis emitido. Verla no cuenta como
     * impresión: eso lo hace imprimir(), desde el botón de la vista previa,
     * que sólo aparece con el permiso de imprimir.
     */
    public function show(Request $request, HistoriaClinica $historiaClinica, Muestra $muestra): Response
    {
        $this->asegurarEmitido($historiaClinica, $muestra);

        $muestra->load([
            'servicio:id,clave,siglas,descripcion,metodo_id,analista_id,area_id',
            'servicio.metodo:id,nombre',
            'servicio.normas:id,nombre,descripcion',
            'servicio.analista:id,nombre',
            'servicio.area:id,analista_responsable_id',
            'servicio.area.analistaResponsable:id,name,titulo',
            'tiposMuestra:id,nombre',
            'diagnostico.muestras',
            'diagnostico.emisor:id,name,titulo',
            'diagnostico.creadoPor:id,name,titulo',
        ]);

        $historiaClinica->load([
            'propietario:id,nombre,apellidos',
            'direccion.municipio:id,nombre',
            'direccion.estado:id,nombre',
            'explotacion.municipio:id,nombre',
            'explotacion.estado:id,nombre',
            'especie:id,nombre',
            'raza:id,nombre',
            'funcionZootecnica:id,nombre',
            'muestras' => fn ($q) => $q->orderBy('id'),
            'muestras.diagnostico:id,muestra_id,estado,impresiones',
        ]);

        // Los análisis cancelados no se imprimen ni cuentan en "Diag. n de m".
        $vigentes = $historiaClinica->muestras
            ->reject(fn ($m) => $m->diagnostico?->estado === Diagnostico::ESTADO_CANCELADO)
            ->values();

        // Sólo el PCR de influenza aviar lleva el QR para validar el
        // resultado; el folio se crea la primera vez que se genera la hoja.
        $esInfluenzaAviarPcr = (bool) $muestra->servicio?->esInfluenzaAviarPcr();
        $muestra->setAttribute('es_influenza_aviar_pcr', $esInfluenzaAviarPcr);
        $muestra->setAttribute('url_validacion', $esInfluenzaAviarPcr
            ? config('services.validacion.url').'?folio='.$muestra->diagnostico->asegurarFolioValidacion()
            : null);

        $datosGenerales = DatosGeneral::with(['municipio:id,nombre', 'estado:id,nombre'])->first();

        return Inertia::render('HistoriasClinicas/Resultados', [
            'historia' => $historiaClinica->only([
                'id', 'numero_caso', 'fecha_recepcion', 'sexo', 'edad_unidad', 'edad_valor',
                'animales_explotacion', 'medico_muestra', 'propietario', 'direccion', 'explotacion',
                'especie', 'raza', 'funcionZootecnica',
            ]),
            'muestra' => $muestra,
            'numero' => $vigentes->search(fn ($m) => $m->id === $muestra->id) + 1,
            'total' => $vigentes->count(),
            'datosGenerales' => $datosGenerales,
            'firmaAnalista' => $this->firmaAnalista($muestra),
            'usuario' => $request->user()->username ?? $request->user()->name,
            'fechaImpresion' => now()->format('d/m/Y H:i'),
            'anexos' => $this->anexos($historiaClinica, $muestra),
            'puedeImprimir' => $request->user()->tienePermisoGranular(self::PERMISO_IMPRIMIR),
            'puedeReimprimir' => $request->user()->tienePermisoGranular(self::PERMISO_REIMPRIMIR),
        ]);
    }

    /**
     * Registra una impresión de la hoja de un análisis: suma uno a su número
     * de impresión. La historia queda impresa del todo cuando cada análisis
     * no cancelado se ha impreso al menos una vez; si no, en parte.
     */
    public function imprimir(Request $request, HistoriaClinica $historiaClinica, Muestra $muestra): JsonResponse
    {
        $this->asegurarEmitido($historiaClinica, $muestra);

        // La primera impresión pide el permiso de imprimir; las siguientes, el
        // de reimprimir.
        $reimpresion = $muestra->diagnostico->impresiones > 0;
        abort_unless(
            $request->user()->tienePermisoGranular($reimpresion ? self::PERMISO_REIMPRIMIR : self::PERMISO_IMPRIMIR),
            403,
            $reimpresion ? 'No tiene permiso para reimprimir.' : 'No tiene permiso para imprimir.',
        );

        DB::transaction(function () use ($historiaClinica, $muestra) {
            $muestra->diagnostico->increment('impresiones');

            $todosImpresos = $historiaClinica->muestras()->with('diagnostico:id,muestra_id,estado,impresiones')->get()
                ->reject(fn ($m) => $m->diagnostico?->estado === Diagnostico::ESTADO_CANCELADO)
                ->every(fn ($m) => ($m->diagnostico?->impresiones ?? 0) > 0);

            $historiaClinica->update([
                'impreso' => $todosImpresos ? HistoriaClinica::IMPRESO_SI : HistoriaClinica::IMPRESO_PARCIAL,
            ]);
        });

        return response()->json([
            'impresiones' => $muestra->diagnostico->impresiones,
            'fechaImpresion' => now()->format('d/m/Y H:i'),
        ]);
    }

    /**
     * Nombre que firma como analista: el analista asignado al análisis en el
     * catálogo de servicios; si no tiene, el responsable del área del análisis
     * y, si el área tampoco, quien emitió el resultado, con su título. En los
     * emitidos antes de registrar al emisor firma quien capturó el diagnóstico.
     */
    private function firmaAnalista(Muestra $muestra): ?string
    {
        if (filled($muestra->servicio?->analista?->nombre)) {
            return $muestra->servicio->analista->nombre;
        }

        $firmante = $muestra->servicio?->area?->analistaResponsable
            ?? $muestra->diagnostico->emisor
            ?? $muestra->diagnostico->creadoPor;

        return $firmante ? trim("{$firmante->titulo} {$firmante->name}") : null;
    }

    /**
     * Archivo anexo de la hoja (ver anexos()), con el mismo acceso que la
     * vista previa: quien imprime la hoja no siempre puede abrir la captura.
     */
    public function anexo(HistoriaClinica $historiaClinica, Muestra $muestra, string $archivo): StreamedResponse
    {
        $this->asegurarEmitido($historiaClinica, $muestra);
        abort_unless((bool) $muestra->servicio?->imprimeAnexos(), 404);

        $registro = collect((new InformacionAdicional)->archivos($muestra->diagnostico))->firstWhere('id', $archivo);
        abort_unless($registro && Storage::disk(InformacionAdicional::DISCO)->exists($registro['ruta']), 404);

        return Storage::disk(InformacionAdicional::DISCO)->response($registro['ruta'], $registro['nombre'], [], 'inline');
    }

    /**
     * Archivos de la información adicional que se imprimen tras la hoja (sólo
     * en el antibiograma). Las imágenes y los PDF se imprimen; los demás
     * (Word, Excel...) sólo se mencionan en la hoja.
     *
     * @return list<array{id: string, nombre: string, tipo: string, url: string}>
     */
    private function anexos(HistoriaClinica $historiaClinica, Muestra $muestra): array
    {
        if (! $muestra->servicio?->imprimeAnexos()) {
            return [];
        }

        return array_map(fn (array $archivo) => [
            'id' => $archivo['id'],
            'nombre' => $archivo['nombre'],
            'tipo' => match (strtolower(pathinfo($archivo['nombre'], PATHINFO_EXTENSION))) {
                'jpg', 'jpeg', 'png' => 'imagen',
                'pdf' => 'pdf',
                default => 'otro',
            },
            'url' => route('historias-clinicas.anexo-resultado', [$historiaClinica, $muestra, $archivo['id']]),
        ], (new InformacionAdicional)->archivos($muestra->diagnostico));
    }

    /** Sólo tienen hoja los análisis emitidos de la propia historia. */
    private function asegurarEmitido(HistoriaClinica $historiaClinica, Muestra $muestra): void
    {
        abort_unless($muestra->historia_clinica_id === $historiaClinica->id, 404);
        abort_unless(
            $muestra->diagnostico?->estado === Diagnostico::ESTADO_EMITIDO,
            404,
            'El análisis todavía no tiene resultado emitido.',
        );
    }
}
