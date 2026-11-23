import { SparklesIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import { gruposDeMuestras, textoDePlantilla } from '../_plantillas';

const escaparHtml = (texto) => String(texto)
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/**
 * Plantilla del catálogo para armar el texto del resultado con las
 * cantidades de las muestras capturadas. La plantilla elegida no se guarda.
 */
export default function PlantillaResultado({ props, editable, muestras, resultado, reemplazarResultado, celda }) {
    const [plantillaId, setPlantillaId] = useState('');

    if (!editable) return null;

    const plantilla = props.plantillas.find((p) => String(p.id) === plantillaId);
    const grupos = gruposDeMuestras(muestras);
    const puedeGenerar = plantilla && grupos.length > 0;

    function generar() {
        const textoActual = resultado.replace(/<[^>]*>/g, '').trim();
        if (textoActual && !confirm('Se reemplazará el texto actual del resultado. ¿Continuar?')) return;

        reemplazarResultado(escaparHtml(textoDePlantilla(plantilla, grupos)));
    }

    return (
        <div className="mb-2 flex flex-wrap items-end gap-2">
            <div className="min-w-[16rem] flex-1">
                <label htmlFor="plantilla_resultado" className="mb-1 block text-xs font-medium text-gray-600">Plantilla</label>
                <select id="plantilla_resultado" value={plantillaId} onChange={(e) => setPlantillaId(e.target.value)} className={celda}>
                    <option value="">{props.plantillas.length ? '— Elige una plantilla —' : 'No hay plantillas en el catálogo'}</option>
                    {props.plantillas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                </select>
            </div>
            <button
                type="button"
                onClick={generar}
                disabled={!puedeGenerar}
                title={puedeGenerar ? 'Generar el texto del resultado' : 'Elige una plantilla y captura al menos una muestra con resultado'}
                aria-label="Generar el texto del resultado"
                className="rounded-md bg-brand p-2 text-white hover:bg-brand-hover disabled:opacity-40"
            >
                <SparklesIcon className="h-5 w-5" aria-hidden="true" />
            </button>
        </div>
    );
}
