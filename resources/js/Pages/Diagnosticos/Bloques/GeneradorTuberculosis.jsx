import { SparklesIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';

const escaparHtml = (texto) => String(texto)
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/** "3 Muestras: PULMON, GANGLIO": cantidad total y tipos del análisis. */
function lineaMuestras(desglose) {
    const cantidad = desglose.reduce((suma, d) => suma + (parseInt(d.cantidad, 10) || 0), 0);
    const tipos = [...new Set(desglose.map((d) => d.tipo?.trim()).filter(Boolean))].join(', ');
    return `${cantidad} ${cantidad === 1 ? 'Muestra' : 'Muestras'}: ${escaparHtml(tipos)}`;
}

export const PLANTILLAS = [
    {
        valor: 'todas_negativas',
        etiqueta: 'Todas las muestras negativas',
        html: (desglose) => [
            lineaMuestras(desglose),
            'No se observó aislamiento',
            'Descripción macroscópica:',
            'Se reciben ______________ .',
        ].join('<br>'),
    },
    {
        valor: 'negativo',
        etiqueta: 'Negativo',
        html: () => 'No se observó aislamiento',
    },
    {
        valor: 'positivo_pendiente',
        etiqueta: 'Aislamiento positivo, pendiente bioquímicas',
        html: () => ['Aislamiento positivo, pendiente bioquímicas', 'Descripción macroscópica:'].join('<br>'),
    },
    {
        valor: 'positivo_bovis',
        etiqueta: 'Positivo a Mycobacterium bovis',
        html: () => 'Positivo a <i>Mycobacterium bovis</i>',
    },
];

/** Elige una de las plantillas de tuberculosis y la pone como resultado. */
export default function GeneradorTuberculosis({ editable, desglose, resultado, reemplazarResultado, celda }) {
    const [plantilla, setPlantilla] = useState(PLANTILLAS[0].valor);

    if (!editable) return null;

    function generar() {
        const textoActual = resultado.replace(/<[^>]*>/g, '').trim();
        if (textoActual && !confirm('Se reemplazará el texto actual del resultado. ¿Continuar?')) return;

        reemplazarResultado(PLANTILLAS.find((p) => p.valor === plantilla).html(desglose));
    }

    return (
        <div className="mb-2 flex flex-wrap items-end gap-2">
            <div className="min-w-[14rem] flex-1">
                <label htmlFor="plantilla_tuberculosis" className="mb-1 block text-xs font-medium text-gray-600">Plantilla del resultado</label>
                <select id="plantilla_tuberculosis" value={plantilla} onChange={(e) => setPlantilla(e.target.value)} className={celda}>
                    {PLANTILLAS.map((p) => <option key={p.valor} value={p.valor}>{p.etiqueta}</option>)}
                </select>
            </div>
            <button
                type="button"
                onClick={generar}
                className="inline-flex items-center gap-1.5 rounded-md bg-brand px-3 py-2 text-sm font-medium text-white hover:bg-brand-hover"
            >
                <SparklesIcon className="h-4 w-4" aria-hidden="true" />
                Usar plantilla
            </button>
        </div>
    );
}
