import InputError from '@/Components/InputError';
import { SparklesIcon } from '@heroicons/react/24/outline';
import { clasificar, lineasResultado } from './_betaAgonistas';
import TablaFilas, { TituloBloque } from './_TablaFilas';

const COLUMNAS = [
    { campo: 'identificacion', etiqueta: 'Identificación' },
    { campo: 'concentracion', etiqueta: 'Concentración (ppb)', tipo: 'numero', paso: '0.01', ancho: 'w-48' },
];

const escaparHtml = (texto) => String(texto)
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/**
 * β-agonistas por ELISA: con el punto de corte y la concentración de cada
 * muestra se llenan las muestras (negativas y positivas, con sus
 * identificaciones) y el texto del resultado.
 */
export default function BetaAgonistas({ valor, onChange, errores, editable, celda, resultado, reemplazarResultado, reemplazarMuestras, tipoMuestra }) {
    const filas = valor.filas ?? [];
    const corte = parseFloat(valor.punto_corte);
    const grupos = corte > 0 ? clasificar(filas, corte) : [];
    const puedeGenerar = editable && valor.analito?.trim() && grupos.length > 0;
    const cambiar = (campo, v) => onChange({ ...valor, [campo]: v });

    function generar() {
        const textoActual = resultado.replace(/<[^>]*>/g, '').trim();
        if (textoActual && !confirm('Se reemplazarán las muestras y el texto del resultado. ¿Continuar?')) return;

        reemplazarMuestras(grupos.map(({ resultado: r, filas: f }) => ({
            cantidad: String(f.length),
            identificacion: tipoMuestra,
            resultado: r,
            aretes: f.map((x) => x.identificacion).join(', '),
        })));
        reemplazarResultado(lineasResultado(grupos, valor.analito.trim(), valor.punto_corte).map(escaparHtml).join('<br>'));
    }

    return (
        <div className="mt-6">
            <TituloBloque>Detección de β-agonistas</TituloBloque>
            <div className="mb-2 flex flex-wrap items-end gap-3">
                <div className="min-w-[12rem]">
                    <label htmlFor="beta_analito" className="mb-1 block text-xs font-medium text-gray-600">Analito</label>
                    <input id="beta_analito" type="text" maxLength={50} value={valor.analito ?? ''} disabled={!editable}
                        onChange={(e) => cambiar('analito', e.target.value)} className={celda} />
                    <InputError message={errores.analito} className="mt-1" />
                </div>
                <div className="w-40">
                    <label htmlFor="beta_corte" className="mb-1 block text-xs font-medium text-gray-600">Punto de corte (ppb)</label>
                    <input id="beta_corte" type="number" min="0" step="0.01" value={valor.punto_corte ?? ''} disabled={!editable}
                        onChange={(e) => cambiar('punto_corte', e.target.value)} className={celda} />
                    <InputError message={errores.punto_corte} className="mt-1" />
                </div>
                {editable && (
                    <button
                        type="button"
                        onClick={generar}
                        disabled={!puedeGenerar}
                        title={puedeGenerar ? 'Llenar las muestras y el texto del resultado' : 'Captura el analito, el punto de corte y al menos una concentración'}
                        aria-label="Llenar las muestras y el texto del resultado"
                        className="rounded-md bg-brand p-2 text-white hover:bg-brand-hover disabled:opacity-40"
                    >
                        <SparklesIcon className="h-5 w-5" aria-hidden="true" />
                    </button>
                )}
                {grupos.length > 0 && (
                    <span className="text-xs text-gray-600">
                        {grupos.map((g) => `${g.filas.length} ${g.resultado}${g.filas.length > 1 ? 's' : ''}`).join(' · ')}
                    </span>
                )}
            </div>
            <TablaFilas
                columnas={COLUMNAS}
                filas={filas}
                onChange={(nuevas) => cambiar('filas', nuevas)}
                errores={errores}
                editable={editable}
                celda={celda}
                maximo={200}
                textoAgregar="Agregar muestra"
                textoVacio="Sin concentraciones capturadas."
            />
        </div>
    );
}
