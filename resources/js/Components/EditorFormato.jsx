import { useEffect, useRef } from 'react';

/** Texto sin etiquetas de un HTML con formato (para títulos y conteos). */
export function textoPlano(html) {
    if (!html) return '';
    return new DOMParser().parseFromString(html, 'text/html').body.textContent ?? '';
}

const BLOQUES = new Set(['P', 'DIV', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'TR']);

/**
 * Reduce el HTML pegado (Word, PDF, páginas web) a texto con <b>, <i>, <u> y
 * saltos de línea, tomando el formato tanto de las etiquetas como de los
 * estilos en línea: Word marca las cursivas con style="font-style:italic".
 */
function limpiarPegado(html) {
    const cuerpo = new DOMParser().parseFromString(html, 'text/html').body;
    const escapar = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    function recorrer(nodo) {
        if (nodo.nodeType === Node.TEXT_NODE) return escapar(nodo.nodeValue.replace(/\s+/g, ' '));
        if (nodo.nodeType !== Node.ELEMENT_NODE || ['STYLE', 'SCRIPT', 'META', 'TITLE'].includes(nodo.tagName)) return '';
        if (nodo.tagName === 'BR') return '<br>';

        let contenido = Array.from(nodo.childNodes).map(recorrer).join('');
        const estilo = nodo.style ?? {};
        const peso = estilo.fontWeight;
        if (['B', 'STRONG'].includes(nodo.tagName) || peso === 'bold' || Number(peso) >= 600) contenido = `<b>${contenido}</b>`;
        if (['I', 'EM'].includes(nodo.tagName) || estilo.fontStyle === 'italic') contenido = `<i>${contenido}</i>`;
        if (nodo.tagName === 'U' || (estilo.textDecoration ?? '').includes('underline')) contenido = `<u>${contenido}</u>`;

        return BLOQUES.has(nodo.tagName) ? `${contenido}<br>` : contenido;
    }

    return recorrer(cuerpo).replace(/(<br>)+$/, '');
}

/**
 * Editor mínimo sobre contentEditable: negritas, cursivas, subrayado,
 * mayúsculas/minúsculas de la selección y quitar formato. El
 * HTML se limpia en el servidor. El contenido inicial se pone sólo al montar:
 * para cargar otro valor, cambia la `key` del componente.
 */
export default function EditorFormato({ id, valor, onChange, filas = 6 }) {
    const ref = useRef(null);

    useEffect(() => {
        if (ref.current) ref.current.innerHTML = valor ?? '';
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    function alEscribir() {
        onChange(textoPlano(ref.current.innerHTML).trim() === '' ? '' : ref.current.innerHTML);
    }

    function formato(comando) {
        ref.current.focus();
        document.execCommand(comando);
        alEscribir();
    }

    // Cambia mayúsculas/minúsculas sólo del texto seleccionado, nodo por nodo,
    // para no perder el formato. Sin selección, cambia todo el texto.
    function cambiarMayusculas(mayusculas) {
        const cambiar = (t) => (mayusculas ? t.toLocaleUpperCase('es-MX') : t.toLocaleLowerCase('es-MX'));
        const seleccion = window.getSelection();
        const rango = seleccion.rangeCount ? seleccion.getRangeAt(0) : null;
        const dentro = rango && ref.current.contains(rango.commonAncestorContainer) && !rango.collapsed;

        const recorrido = document.createTreeWalker(ref.current, NodeFilter.SHOW_TEXT);
        for (let nodo = recorrido.nextNode(); nodo; nodo = recorrido.nextNode()) {
            if (!dentro) {
                nodo.nodeValue = cambiar(nodo.nodeValue);
                continue;
            }
            if (!rango.intersectsNode(nodo)) continue;
            const inicio = nodo === rango.startContainer ? rango.startOffset : 0;
            const fin = nodo === rango.endContainer ? rango.endOffset : nodo.nodeValue.length;
            const v = nodo.nodeValue;
            nodo.nodeValue = v.slice(0, inicio) + cambiar(v.slice(inicio, fin)) + v.slice(fin);
        }

        // Cambiar nodeValue colapsa la selección: se restaura igual.
        if (dentro) {
            seleccion.removeAllRanges();
            seleccion.addRange(rango);
        }
        alEscribir();
    }

    function alPegar(e) {
        const html = e.clipboardData.getData('text/html');
        if (!html) return; // texto sin formato: lo pega el navegador
        e.preventDefault();
        document.execCommand('insertHTML', false, limpiarPegado(html));
        alEscribir();
    }

    const boton = 'rounded px-2 py-1 text-sm text-gray-700 hover:bg-gray-200';

    return (
        <div className="mt-1 rounded-md border border-gray-300 shadow-sm focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500">
            <div className="flex items-center gap-1 border-b border-gray-200 bg-gray-50 px-2 py-1">
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => formato('bold')} className={`${boton} font-bold`} title="Negritas">B</button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => formato('italic')} className={`${boton} italic`} title="Cursivas">I</button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => formato('underline')} className={`${boton} underline`} title="Subrayado">U</button>
                <span className="mx-1 h-4 w-px bg-gray-300" aria-hidden="true" />
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => cambiarMayusculas(true)} className={boton} title="Selección a mayúsculas">AA</button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => cambiarMayusculas(false)} className={boton} title="Selección a minúsculas">aa</button>
                <span className="mx-1 h-4 w-px bg-gray-300" aria-hidden="true" />
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => formato('removeFormat')} className={boton} title="Quitar formato de la selección">Quitar formato</button>
            </div>
            <div
                id={id}
                ref={ref}
                role="textbox"
                aria-multiline="true"
                contentEditable
                suppressContentEditableWarning
                onInput={alEscribir}
                onPaste={alPegar}
                style={{ minHeight: `${filas * 1.5}rem` }}
                className="px-3 py-2 text-sm focus:outline-none"
            />
        </div>
    );
}
