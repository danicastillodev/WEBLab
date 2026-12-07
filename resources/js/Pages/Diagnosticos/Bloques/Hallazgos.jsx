import InputError from '@/Components/InputError';

/** Hallazgos de la necropsia o de la histopatología; van en la hoja de resultados. */
export default function Hallazgos({ props, valor, onChange, errores, editable, celda }) {
    const texto = valor.texto ?? '';

    return (
        <div className="mt-6">
            <div className="mb-1 flex items-baseline justify-between">
                <label htmlFor="hallazgos" className="text-xs font-medium uppercase tracking-wider text-gray-500">
                    Hallazgos
                </label>
                {editable && <span className="text-xs text-gray-500">{texto.length}/{props.maximo}</span>}
            </div>
            <textarea
                id="hallazgos"
                rows={6}
                maxLength={props.maximo}
                value={texto}
                disabled={!editable}
                placeholder="Lesiones macroscópicas y microscópicas por órgano"
                onChange={(e) => onChange({ ...valor, texto: e.target.value })}
                className={`${celda} resize-y`}
            />
            <InputError message={errores.texto} className="mt-1" />
        </div>
    );
}
