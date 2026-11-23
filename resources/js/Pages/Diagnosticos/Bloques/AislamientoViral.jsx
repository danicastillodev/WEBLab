import InputError from '@/Components/InputError';
import { TituloBloque } from './_TablaFilas';

/** Aislamiento en embrión de pollo: pases, hemoaglutinación y virus identificado. */
export default function AislamientoViral({ valor, onChange, errores, editable, celda }) {
    const cambiar = (campo, v) => onChange({ ...valor, [campo]: v });

    return (
        <div className="mt-6">
            <TituloBloque>Aislamiento en embrión de pollo</TituloBloque>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                    <label htmlFor="aislamiento_pases" className="mb-1 block text-xs font-medium text-gray-600">Pases</label>
                    <input id="aislamiento_pases" type="number" min="1" max="5" value={valor.pases ?? ''} disabled={!editable}
                        onChange={(e) => cambiar('pases', e.target.value)} className={celda} />
                    <InputError message={errores.pases} className="mt-1" />
                </div>
                <div>
                    <label htmlFor="aislamiento_ha" className="mb-1 block text-xs font-medium text-gray-600">Hemoaglutinación</label>
                    <select id="aislamiento_ha" value={valor.hemoaglutinacion ?? ''} disabled={!editable}
                        onChange={(e) => cambiar('hemoaglutinacion', e.target.value)} className={celda}>
                        <option value="">—</option>
                        <option value="positiva">Positiva</option>
                        <option value="negativa">Negativa</option>
                    </select>
                    <InputError message={errores.hemoaglutinacion} className="mt-1" />
                </div>
                <div>
                    <label htmlFor="aislamiento_virus" className="mb-1 block text-xs font-medium text-gray-600">Virus identificado</label>
                    <input id="aislamiento_virus" type="text" maxLength={150} value={valor.virus ?? ''} disabled={!editable}
                        onChange={(e) => cambiar('virus', e.target.value)} className={celda} />
                    <InputError message={errores.virus} className="mt-1" />
                </div>
            </div>
        </div>
    );
}
