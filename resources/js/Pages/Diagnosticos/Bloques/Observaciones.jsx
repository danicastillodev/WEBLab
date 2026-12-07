import InputError from '@/Components/InputError';

/** Observaciones en texto libre; se guardan con el diagnóstico. */
export default function Observaciones({ props, valor, onChange, errores, editable, celda }) {
    const texto = valor.texto ?? '';

    return (
        <div className="mt-6">
            <div className="mb-1 flex items-baseline justify-between">
                <label htmlFor="observaciones" className="text-xs font-medium uppercase tracking-wider text-gray-500">
                    Observaciones
                </label>
                {editable && <span className="text-xs text-gray-500">{texto.length}/{props.maximo}</span>}
            </div>
            <textarea
                id="observaciones"
                rows={4}
                maxLength={props.maximo}
                value={texto}
                disabled={!editable}
                onChange={(e) => onChange({ ...valor, texto: e.target.value })}
                className={`${celda} resize-y`}
            />
            <InputError message={errores.texto} className="mt-1" />
        </div>
    );
}
