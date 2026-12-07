import InputError from '@/Components/InputError';
import { TituloBloque } from './_TablaFilas';

/** Peso eliminado (hidrólisis alcalina o RPBI) y folio del manifiesto. */
export default function Eliminacion({ valor, onChange, errores, editable, celda }) {
    const cambiar = (campo, v) => onChange({ ...valor, [campo]: v });

    return (
        <div className="mt-6">
            <TituloBloque>Eliminación</TituloBloque>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                    <label htmlFor="eliminacion_peso" className="mb-1 block text-xs font-medium text-gray-600">Peso eliminado (kg)</label>
                    <input id="eliminacion_peso" type="number" min="0" step="0.01" value={valor.peso_kg ?? ''} disabled={!editable}
                        onChange={(e) => cambiar('peso_kg', e.target.value)} className={celda} />
                    <InputError message={errores.peso_kg} className="mt-1" />
                </div>
                <div>
                    <label htmlFor="eliminacion_manifiesto" className="mb-1 block text-xs font-medium text-gray-600">Folio de manifiesto</label>
                    <input id="eliminacion_manifiesto" type="text" maxLength={50} value={valor.manifiesto ?? ''} disabled={!editable}
                        onChange={(e) => cambiar('manifiesto', e.target.value)} className={celda} />
                    <InputError message={errores.manifiesto} className="mt-1" />
                </div>
            </div>
        </div>
    );
}
