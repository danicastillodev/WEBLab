<?php

namespace App\Diagnosticos\Bloques;

use App\Diagnosticos\Bloque;
use App\Models\Diagnostico;
use App\Models\Muestra;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Archivos de apoyo del diagnóstico (fotos, reportes de equipo, hojas de
 * cálculo...). Se guardan en el disco local, fuera de public, y su lista va en
 * extras.informacion_adicional.archivos; se ven o descargan con
 * diagnosticos.archivo, que revisa el acceso al análisis.
 *
 * Al guardar llegan los id de los archivos que se conservan (los demás se
 * borran) y los archivos nuevos.
 */
class InformacionAdicional extends Bloque
{
    public const DISCO = 'local';

    /** Tamaño máximo de cada archivo, en KB. */
    public const MAXIMO_KB = 10240;

    /** Archivos nuevos que se pueden subir en un solo guardado. */
    public const MAXIMO_ARCHIVOS = 10;

    public const EXTENSIONES = ['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx', 'xls', 'xlsx', 'csv', 'txt'];

    public function clave(): string
    {
        return 'informacion_adicional';
    }

    public function reglas(bool $emitir, Muestra $muestra): array
    {
        return [
            'conservar' => ['nullable', 'array'],
            'conservar.*' => ['string'],
            'nuevos' => ['nullable', 'array', 'max:'.self::MAXIMO_ARCHIVOS],
            'nuevos.*' => ['file', 'max:'.self::MAXIMO_KB, 'mimes:'.implode(',', self::EXTENSIONES)],
        ];
    }

    public function guardar(Diagnostico $diagnostico, array $datos): void
    {
        $conservar = $datos['conservar'] ?? [];
        [$conservados, $quitados] = collect($this->archivos($diagnostico))
            ->partition(fn (array $archivo) => in_array($archivo['id'], $conservar, true));

        $nuevos = array_map(fn (UploadedFile $archivo) => [
            'id' => (string) Str::uuid(),
            'nombre' => $archivo->getClientOriginalName(),
            'ruta' => $archivo->store("diagnosticos/{$diagnostico->id}", self::DISCO),
            'tamano' => $archivo->getSize(),
        ], $datos['nuevos'] ?? []);

        $this->guardarEnExtras($diagnostico, ['archivos' => [...$conservados->values(), ...$nuevos]]);

        // Los quitados se borran del disco sólo si el guardado se confirma.
        DB::afterCommit(fn () => Storage::disk(self::DISCO)->delete($quitados->pluck('ruta')->all()));
    }

    public function valor(?Diagnostico $diagnostico): array
    {
        return ['conservar' => array_column($this->archivos($diagnostico), 'id'), 'nuevos' => []];
    }

    public function props(Muestra $muestra, ?Diagnostico $diagnostico): array
    {
        return [
            'archivos' => array_map(fn (array $archivo) => [
                'id' => $archivo['id'],
                'nombre' => $archivo['nombre'],
                'tamano' => $archivo['tamano'],
                'url' => route('diagnosticos.archivo', [$muestra, $archivo['id']]),
            ], $this->archivos($diagnostico)),
            'maximoKb' => self::MAXIMO_KB,
            'maximoArchivos' => self::MAXIMO_ARCHIVOS,
            'extensiones' => self::EXTENSIONES,
            // Para guardar sólo los archivos cuando el diagnóstico ya no se
            // puede modificar (DiagnosticosController::guardarArchivos).
            'urlGuardar' => route('diagnosticos.archivos', $muestra),
        ];
    }

    /** @return list<array{id: string, nombre: string, ruta: string, tamano: int}> */
    public function archivos(?Diagnostico $diagnostico): array
    {
        return $diagnostico?->extras[$this->clave()]['archivos'] ?? [];
    }
}
