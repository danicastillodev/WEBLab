import InputError from '@/Components/InputError';
import { TituloBloque } from './_TablaFilas';

const CRECIMIENTO = [
    { value: 'con_crecimiento', label: 'Con crecimiento' },
    { value: 'sin_crecimiento', label: 'Sin crecimiento' },
    { value: 'contaminado', label: 'Contaminado' },
];

const LECTURA = [
    { value: 'positiva', label: 'Positiva' },
    { value: 'negativa', label: 'Negativa' },
];

function Seleccion({ id, etiqueta, valor, opciones, onChange, editable, celda, error }) {
    return (
        <div>
            <label htmlFor={id} className="mb-1 block text-xs font-medium text-gray-600">{etiqueta}</label>
            <select id={id} value={valor ?? ''} disabled={!editable} onChange={(e) => onChange(e.target.value)} className={celda}>
                <option value="">—</option>
                {opciones.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <InputError message={error} className="mt-1" />
        </div>
    );
}

/**
 * Bacteriología de tuberculosis: baciloscopia, cultivo en Stonebrink y
 * Lowenstein-Jensen, tipificación bioquímica y la micobacteria identificada.
 */
export default function CultivoMicobacterias({ props, valor, onChange, errores, editable, celda }) {
    const cambiar = (campo, v) => onChange({ ...valor, [campo]: v });
    const bioquimicas = valor.bioquimicas ?? {};
    const comun = { editable, celda };

    return (
        <div className="mt-6">
            <TituloBloque>Cultivo de micobacterias</TituloBloque>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <Seleccion id="tb_baciloscopia" etiqueta="Baciloscopia (Z-N)" valor={valor.baciloscopia} opciones={LECTURA}
                    onChange={(v) => cambiar('baciloscopia', v)} error={errores.baciloscopia} {...comun} />
                <Seleccion id="tb_stonebrink" etiqueta="Stonebrink" valor={valor.stonebrink} opciones={CRECIMIENTO}
                    onChange={(v) => cambiar('stonebrink', v)} error={errores.stonebrink} {...comun} />
                <Seleccion id="tb_lj" etiqueta="Lowenstein-Jensen" valor={valor.lowenstein_jensen} opciones={CRECIMIENTO}
                    onChange={(v) => cambiar('lowenstein_jensen', v)} error={errores.lowenstein_jensen} {...comun} />
                <div>
                    <label htmlFor="tb_semanas" className="mb-1 block text-xs font-medium text-gray-600">Semanas de incubación</label>
                    <input id="tb_semanas" type="number" min="1" max="12" value={valor.semanas ?? ''} disabled={!editable}
                        onChange={(e) => cambiar('semanas', e.target.value)} className={celda} />
                    <InputError message={errores.semanas} className="mt-1" />
                </div>
            </div>

            <p className="mb-1 mt-4 text-xs font-medium text-gray-600">Pruebas bioquímicas</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
                {Object.entries(props.bioquimicas).map(([clave, etiqueta]) => (
                    <Seleccion key={clave} id={`tb_bq_${clave}`} etiqueta={etiqueta} valor={bioquimicas[clave]} opciones={LECTURA}
                        onChange={(v) => cambiar('bioquimicas', { ...bioquimicas, [clave]: v })}
                        error={errores[`bioquimicas.${clave}`]} {...comun} />
                ))}
            </div>

            <div className="mt-4 max-w-sm">
                <Seleccion id="tb_identificacion" etiqueta="Identificación"
                    valor={valor.identificacion}
                    opciones={props.identificaciones.map((i) => ({ value: i, label: i }))}
                    onChange={(v) => cambiar('identificacion', v)} error={errores.identificacion} {...comun} />
            </div>
        </div>
    );
}
