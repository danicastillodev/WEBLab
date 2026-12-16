<?php

namespace App\Support;

use DOMDocument;
use DOMElement;
use DOMNode;

/**
 * Texto con formato mínimo (negritas, cursivas, subrayado y saltos de línea)
 * que se captura en un editor y se imprime tal cual. Cualquier otro HTML se
 * reduce a esas etiquetas, sin atributos; el formato que venga como estilo en
 * línea (Word pega style="font-style:italic") se convierte en su etiqueta.
 */
class TextoConFormato
{
    private const BLOQUES = ['p', 'div', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'tr'];

    private const IGNORADAS = ['script', 'style', 'head', 'title', 'meta'];

    public static function limpiar(?string $html): ?string
    {
        if ($html === null || trim($html) === '') {
            return null;
        }

        $documento = new DOMDocument;
        $previo = libxml_use_internal_errors(true);
        $documento->loadHTML('<?xml encoding="UTF-8"><body>'.$html.'</body>', LIBXML_NOERROR | LIBXML_NOWARNING);
        libxml_clear_errors();
        libxml_use_internal_errors($previo);

        $cuerpo = $documento->getElementsByTagName('body')->item(0);
        $limpio = $cuerpo ? self::recorrer($cuerpo) : '';
        $limpio = preg_replace('/^(?:\s|<br>)+|(?:\s|<br>)+$/u', '', $limpio);

        return self::textoPlano($limpio) === '' ? null : $limpio;
    }

    /** El texto que se lee, sin etiquetas (para búsquedas, títulos y exportaciones). */
    public static function textoPlano(?string $html): string
    {
        $conSaltos = preg_replace('/<br\s*\/?>/i', "\n", (string) $html);

        return trim(html_entity_decode(strip_tags($conSaltos), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
    }

    private static function recorrer(DOMNode $nodo): string
    {
        $salida = '';
        foreach ($nodo->childNodes as $hijo) {
            $salida .= match (true) {
                $hijo->nodeType === XML_TEXT_NODE => htmlspecialchars($hijo->nodeValue, ENT_QUOTES | ENT_HTML5, 'UTF-8', false),
                $hijo instanceof DOMElement => self::elemento($hijo),
                default => '',
            };
        }

        return $salida;
    }

    private static function elemento(DOMElement $elemento): string
    {
        $etiqueta = strtolower($elemento->tagName);
        if (in_array($etiqueta, self::IGNORADAS, true)) {
            return '';
        }
        if ($etiqueta === 'br') {
            return '<br>';
        }

        $contenido = self::recorrer($elemento);
        $estilo = strtolower(str_replace(' ', '', $elemento->getAttribute('style')));

        if (in_array($etiqueta, ['b', 'strong'], true) || preg_match('/font-weight:(bold|[6-9]00)/', $estilo)) {
            $contenido = "<b>{$contenido}</b>";
        }
        if (in_array($etiqueta, ['i', 'em'], true) || str_contains($estilo, 'font-style:italic')) {
            $contenido = "<i>{$contenido}</i>";
        }
        if ($etiqueta === 'u' || preg_match('/text-decoration[a-z-]*:[^;]*underline/', $estilo)) {
            $contenido = "<u>{$contenido}</u>";
        }

        return in_array($etiqueta, self::BLOQUES, true) ? "{$contenido}<br>" : $contenido;
    }
}
