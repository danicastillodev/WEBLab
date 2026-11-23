import { SparklesIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import { listaAretes } from '../_aretes';

const escaparHtml = (texto) => String(texto)
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/**
 * Una línea de resultado por muestra capturada:
 * "3 SUERO SANGUINEO negativos a Brucella por la prueba de Tarjeta".
 * El resultado va en plural cuando la cantidad es mayor a 1.
 */
function lineaResultado(m, bacteria, prueba) {
    const cantidad = parseInt(m.cantidad, 10);
    const resultado = cantidad > 1 ? `${m.resultado}s` : m.resultado;
    return `${cantidad} ${m.identificacion} ${resultado} a ${bacteria} por la prueba de ${prueba}`;
}

/** "12334 12335 12336" → "[12334, 12335, 12336]". Vacío si no se capturaron. */
function aretesEnLinea(aretes) {
    const lista = listaAretes(aretes);
    return lista.length ? `[${lista.join(', ')}]` : '';
}

/**
 * Bacteria y prueba sólo sirven para armar el texto del resultado a partir
 * de las muestras; no se guardan.
 */
export default function GeneradorBrucella({ editable, muestras, resultado, reemplazarResultado, celda }) {
    const [bacteria, setBacteria] = useState('');
    const [prueba, setPrueba] = useState('');

    if (!editable) return null;

    const filasCompletas = muestras.filter((m) => parseInt(m.cantidad, 10) > 0 && m.identificacion && m.resultado);
    const puedeGenerar = bacteria.trim() !== '' && prueba.trim() !== '' && filasCompletas.length > 0;

    function generar() {
        const textoActual = resultado.replace(/<[^>]*>/g, '').trim();
        if (textoActual && !confirm('Se reemplazará el texto actual del resultado. ¿Continuar?')) return;

        reemplazarResultado(filasCompletas
            // Cada muestra: su línea de resultado y, debajo, sus aretes si los tiene.
            .flatMap((m) => [lineaResultado(m, bacteria.trim(), prueba.trim()), aretesEnLinea(m.aretes)])
            .filter(Boolean)
            .map(escaparHtml)
            .join('<br>'));
    }

    return (
        <div className="mb-2 flex flex-wrap items-end gap-2">
            <div className="min-w-[10rem] flex-1">
                <label htmlFor="bacteria" className="mb-1 block text-xs font-medium text-gray-600">Bacteria</label>
                <input id="bacteria" type="text" value={bacteria} onChange={(e) => setBacteria(e.target.value)} className={celda} />
            </div>
            <div className="min-w-[10rem] flex-1">
                <label htmlFor="prueba" className="mb-1 block text-xs font-medium text-gray-600">Prueba</label>
                <input id="prueba" type="text" value={prueba} onChange={(e) => setPrueba(e.target.value)} className={celda} />
            </div>
            <button
                type="button"
                onClick={generar}
                disabled={!puedeGenerar}
                title={puedeGenerar ? 'Generar el texto del resultado' : 'Captura bacteria, prueba y al menos una muestra completa'}
                aria-label="Generar el texto del resultado"
                className="rounded-md bg-brand p-2 text-white hover:bg-brand-hover disabled:opacity-40"
            >
                <SparklesIcon className="h-5 w-5" aria-hidden="true" />
            </button>
        </div>
    );
}
