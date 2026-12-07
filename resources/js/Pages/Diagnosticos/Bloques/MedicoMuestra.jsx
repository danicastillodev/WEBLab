import InputError from '@/Components/InputError';

/** Médico que tomó la muestra; obligatorio para emitir los PCR de influenza. */
export default function MedicoMuestra({ props, valor, onChange, errores, editable, celda }) {
    return (
        <div className="mt-6 sm:max-w-md">
            <label htmlFor="medico_muestra" className="mb-1 block text-xs font-medium uppercase tracking-wider text-gray-500">
                Médico de muestra{props.requerido && <span className="text-red-600"> *</span>}
            </label>
            <input
                id="medico_muestra"
                type="text"
                maxLength={props.maximo}
                value={valor.nombre ?? ''}
                disabled={!editable}
                onChange={(e) => onChange({ ...valor, nombre: e.target.value })}
                className={celda}
            />
            <InputError message={errores.nombre} className="mt-1" />
        </div>
    );
}
