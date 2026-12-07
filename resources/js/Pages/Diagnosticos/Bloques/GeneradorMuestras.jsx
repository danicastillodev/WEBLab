import { SparklesIcon } from '@heroicons/react/24/outline';

const escaparHtml = (texto) => String(texto)
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/** "1 SUERO SANGUINEO NEGATIVO": cantidad, tipo y resultado de la muestra. */
const lineaResultado = (m) => `${parseInt(m.cantidad, 10)} ${m.identificacion} ${m.resultado}`.toUpperCase();

/** Genera el texto del resultado con una línea por muestra capturada. */
export default function GeneradorMuestras({ editable, muestras, resultado, reemplazarResultado }) {
    if (!editable) return null;

    const filasCompletas = muestras.filter((m) => parseInt(m.cantidad, 10) > 0 && m.identificacion && m.resultado);
    const puedeGenerar = filasCompletas.length > 0;

    function generar() {
        const textoActual = resultado.replace(/<[^>]*>/g, '').trim();
        if (textoActual && !confirm('Se reemplazará el texto actual del resultado. ¿Continuar?')) return;

        reemplazarResultado(filasCompletas.map(lineaResultado).map(escaparHtml).join('<br>'));
    }

    return (
        <div className="mb-2 flex justify-end">
            <button
                type="button"
                onClick={generar}
                disabled={!puedeGenerar}
                title={puedeGenerar ? 'Generar el resultado con las muestras' : 'Captura al menos una muestra completa'}
                className="inline-flex items-center gap-1.5 rounded-md bg-brand px-3 py-2 text-sm font-medium text-white hover:bg-brand-hover disabled:opacity-40"
            >
                <SparklesIcon className="h-4 w-4" aria-hidden="true" />
                Generar resultado
            </button>
        </div>
    );
}
