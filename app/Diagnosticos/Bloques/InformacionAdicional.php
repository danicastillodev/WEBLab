<?php

namespace App\Diagnosticos\Bloques;

use App\Diagnosticos\Bloque;
use App\Models\Diagnostico;
use App\Models\Muestra;
use Closure;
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
            // El tamaño se revisa primero y con su propio mensaje, que nombra
            // el archivo: la regla max diría "nuevos.0 no debe ser mayor de
            // 10240 kilobytes".
            'nuevos.*' => ['bail', $this->revisarTamano(...), 'file', 'mimes:'.implode(',', self::EXTENSIONES)],
        ];
    }

    /** Rechaza el archivo que pasa del máximo, nombrándolo. */
    private function revisarTamano(string $atributo, mixed $archivo, Closure $fail): void
    {
        if ($archivo instanceof UploadedFile && $archivo->getSize() > self::MAXIMO_KB * 1024) {
            $tamano = round($archivo->getSize() / 1024 / 1024, 1);
            $fail("«{$archivo->getClientOriginalName()}» pesa {$tamano} MB; el máximo es ".(self::MAXIMO_KB / 1024).' MB por archivo.');
        }
    }

    public function mensajes(): array
    {
        // Lo que pasa del upload_max_filesize de PHP ya no llega: Laravel lo
        // rechaza como "uploaded" antes de correr las reglas.
        return [
            'nuevos.*.uploaded' => 'Un archivo es más grande de lo que acepta el servidor ('.round(self::maximoKb() / 1024, 1).' MB) y no se pudo subir.',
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
            // El navegador revisa estos límites antes de enviar: lo que pasa
            // de upload_max_filesize o post_max_size, PHP ya no lo entrega y
            // no hay forma de contestar con un mensaje claro.
            'maximoKb' => self::maximoKb(),
            'maximoEnvioKb' => self::kbDeIni(ini_get('post_max_size')),
            'maximoArchivos' => self::MAXIMO_ARCHIVOS,
            'extensiones' => self::EXTENSIONES,
            // Para guardar sólo los archivos cuando el diagnóstico ya no se
            // puede modificar (DiagnosticosController::guardarArchivos).
            'urlGuardar' => route('diagnosticos.archivos', $muestra),
        ];
    }

    /** Tamaño máximo por archivo: el del sistema, o el de PHP si es menor. */
    public static function maximoKb(): int
    {
        $php = self::kbDeIni(ini_get('upload_max_filesize'));

        return $php > 0 ? min(self::MAXIMO_KB, $php) : self::MAXIMO_KB;
    }

    /** "8M" → 8192; "0" o vacío (sin límite) → 0. */
    private static function kbDeIni(string|false $valor): int
    {
        $valor = trim((string) $valor);
        $numero = (float) $valor;

        return (int) match (strtolower(substr($valor, -1))) {
            'g' => $numero * 1024 * 1024,
            'm' => $numero * 1024,
            'k' => $numero,
            default => $numero / 1024,
        };
    }

    /** @return list<array{id: string, nombre: string, ruta: string, tamano: int}> */
    public function archivos(?Diagnostico $diagnostico): array
    {
        return $diagnostico?->extras[$this->clave()]['archivos'] ?? [];
    }
}
