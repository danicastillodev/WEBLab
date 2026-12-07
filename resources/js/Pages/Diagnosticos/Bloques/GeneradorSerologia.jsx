import { SparklesIcon } from '@heroicons/react/24/outline';

const escaparHtml = (texto) => String(texto)
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/**
 * Suma las filas con el mismo tipo y resultado, en el orden en que se
 * capturaron: [{ cantidad: 3, tipo: 'SUERO SANGUINEO', resultado: 'negativo' }].
 */
function grupos(muestras) {
    const porClave = new Map();
    for (const m of muestras) {
        const cantidad = parseInt(m.cantidad, 10);
        const tipo = m.identificacion?.trim();
        if (!(cantidad > 0) || !tipo || !m.resultado) continue;
        const clave = `${tipo.toUpperCase()}|${m.resultado}`;
        const grupo = porClave.get(clave) ?? { cantidad: 0, tipo, resultado: m.resultado };
        grupo.cantidad += cantidad;
        porClave.set(clave, grupo);
    }
    return [...porClave.values()];
}

/** "3 muestras de SUERO SANGUINEO negativos"; con 1, en singular. */
function parte({ cantidad, tipo, resultado }) {
    return cantidad === 1
        ? `1 muestra de ${tipo} ${resultado}`
        : `${cantidad} muestras de ${tipo} ${resultado}s`;
}

/**
 * "<n> muestras de <tipo> <resultado> y <n2> muestras de <tipo2> <resultado2>
 * a anticuerpos contra <análisis>", en mayúsculas como el resto de los
 * resultados. Con más de dos grupos van separados por comas.
 */
export function textoSerologia(muestras, analisis) {
    const partes = grupos(muestras).map(parte);
    if (partes.length === 0) return '';
    const unidas = partes.length > 1 ? `${partes.slice(0, -1).join(', ')} y ${partes.at(-1)}` : partes[0];

    return `${unidas} a anticuerpos contra ${analisis}`.replace(/\s+/g, ' ').trim().toLocaleUpperCase('es-MX');
}

/** Genera el texto del resultado con las muestras capturadas y el análisis. */
export default function GeneradorSerologia({ props, editable, muestras, resultado, reemplazarResultado }) {
    if (!editable) return null;

    const texto = textoSerologia(muestras, props.analisis);

    function generar() {
        const textoActual = resultado.replace(/<[^>]*>/g, '').trim();
        if (textoActual && !confirm('Se reemplazará el texto actual del resultado. ¿Continuar?')) return;

        reemplazarResultado(escaparHtml(texto));
    }

    return (
        <div className="mb-2 flex justify-end">
            <button
                type="button"
                onClick={generar}
                disabled={!texto}
                title={texto || 'Captura al menos una muestra completa'}
                className="inline-flex items-center gap-1.5 rounded-md bg-brand px-3 py-2 text-sm font-medium text-white hover:bg-brand-hover disabled:opacity-40"
            >
                <SparklesIcon className="h-4 w-4" aria-hidden="true" />
                Generar resultado
            </button>
        </div>
    );
}
