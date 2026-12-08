<?php

namespace App\Diagnosticos;

use App\Models\Diagnostico;
use App\Models\Muestra;

/**
 * Una particularidad de la captura de diagnóstico (generador de texto, carga
 * de archivos, código QR...) que un perfil de área agrega al formulario común.
 *
 * Cada bloque tiene su componente en resources/js/Pages/Diagnosticos/Bloques,
 * registrado con la misma clave. Sus datos llegan en extras.{clave}.
 */
abstract class Bloque
{
    abstract public function clave(): string;

    /**
     * Reglas de validación de los datos del bloque, sin el prefijo
     * extras.{clave}: ['archivo' => ['required', 'file']].
     *
     * @return array<string, mixed>
     */
    public function reglas(bool $emitir, Muestra $muestra): array
    {
        return [];
    }

    /**
     * Guarda los datos ya validados del bloque, dentro de la misma
     * transacción que el diagnóstico.
     *
     * @param  array<string, mixed>  $datos
     */
    public function guardar(Diagnostico $diagnostico, array $datos): void {}

    /**
     * Valor inicial de los datos del bloque en la captura (extras.{clave}).
     * Por omisión, lo que el bloque guardó con guardarEnExtras().
     *
     * @return array<string, mixed>
     */
    public function valor(?Diagnostico $diagnostico): array
    {
        return $diagnostico?->extras[$this->clave()] ?? [];
    }

    /**
     * Mensajes propios de las reglas del bloque, sin el prefijo
     * extras.{clave}: ['archivo.required' => 'Falta el archivo.'].
     *
     * @return array<string, string>
     */
    public function mensajes(): array
    {
        return [];
    }

    /**
     * Nombre completo de un campo del bloque en la petición, para las reglas
     * que nombran otro campo (required_with, gt...): las claves de reglas()
     * se prefijan solas, sus parámetros no.
     */
    protected function campo(string $campo): string
    {
        return "extras.{$this->clave()}.{$campo}";
    }

    /**
     * Para bloques de campos sueltos: guarda sus datos en la columna JSON
     * diagnosticos.extras, bajo su clave.
     *
     * @param  array<string, mixed>  $datos
     */
    protected function guardarEnExtras(Diagnostico $diagnostico, array $datos): void
    {
        $diagnostico->update(['extras' => [...($diagnostico->extras ?? []), $this->clave() => $datos]]);
    }

    /**
     * Lo que el componente del bloque necesita para mostrarse.
     *
     * @return array<string, mixed>
     */
    public function props(Muestra $muestra, ?Diagnostico $diagnostico): array
    {
        return [];
    }
}
