import ComboboxSelect from '@/Components/ComboboxSelect';
import { EyeIcon } from '@heroicons/react/24/outline';
import InputError from '@/Components/InputError';
import Modal from '@/Components/Modal';
import { router } from '@inertiajs/react';
import { useState } from 'react';
import ResumenDiagnostico from './_resumenDiagnostico';
import { desgloseMuestras } from './_muestras';
import { EstadoAnalisis } from './_estados';

export const complementarioVacio = () => ({ servicio_id: '', tipo_muestra_id: '', cantidad: '1', notas: '' });

/**
 * Análisis complementarios de una necropsia: los que ya se pidieron (cada uno
 * le aparece como pendiente al área de su servicio) y los nuevos que se
 * agregan al guardar o emitir.
 */
export default function AnalisisComplementarios({
    analisis, existentes, servicios, nuevos, onChange, errores, editable, celda,
}) {
    // Complementario emitido cuyo resultado se está consultando.
    const [viendo, setViendo] = useState(null);

    const opciones = servicios.map((s) => ({
        value: s.id,
        label: s.siglas ? `${s.siglas} — ${s.descripcion}` : s.descripcion,
    }));
    const servicioDe = (id) => servicios.find((s) => String(s.id) === String(id));

    function cambiar(i, campo, valor) {
        onChange(nuevos.map((c, j) => {
            if (j !== i) return c;
            const nuevo = { ...c, [campo]: valor };
            // Al cambiar de análisis, el tipo de muestra anterior ya no aplica.
            if (campo === 'servicio_id') nuevo.tipo_muestra_id = '';
            return nuevo;
        }));
    }

    function quitarExistente(c) {
        if (confirm(`¿Quitar el análisis complementario ${c.servicio?.siglas ?? ''}?`)) {
            router.delete(route('diagnosticos.complementarios.destroy', [analisis.id, c.id]), { preserveScroll: true });
        }
    }

    const th = 'px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500';
    const error = (i, campo) => errores[`complementarios.${i}.${campo}`];

    return (
        <div className="mt-6">
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">Análisis complementarios</p>
            <p className="mb-2 text-xs text-gray-500">
                Análisis adicionales derivados de la necropsia. Cada uno queda pendiente para el área que lo realiza.
            </p>

            <table className="min-w-full divide-y divide-gray-200 rounded-md border border-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th className={th}>Análisis</th>
                        <th className={`${th} w-48`}>Tipo de muestra</th>
                        <th className={`${th} w-24`}>Cantidad</th>
                        <th className={th}>Notas</th>
                        <th className={`${th} w-32`}>Status</th>
                        {editable && <th className="w-10" />}
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {existentes.length === 0 && nuevos.length === 0 && (
                        <tr>
                            <td colSpan={6} className="px-3 py-3 text-center text-sm text-gray-500">Sin análisis complementarios.</td>
                        </tr>
                    )}
                    {existentes.map((c) => {
                        const emitido = c.diagnostico?.estado === 'emitido';
                        return (
                            <tr
                                key={`e${c.id}`}
                                onClick={emitido ? () => setViendo(c) : undefined}
                                title={emitido ? 'Ver resultado' : undefined}
                                className={emitido ? 'cursor-pointer hover:bg-gray-50' : ''}
                            >
                                <td className="px-3 py-2 text-sm text-gray-900">
                                    {c.servicio?.siglas && <span className="mr-1 text-gray-500">{c.servicio.siglas}</span>}
                                    {c.servicio?.descripcion}
                                    {c.servicio?.area?.nombre && <span className="block text-xs text-gray-500">{c.servicio.area.nombre}</span>}
                                </td>
                                <td className="px-3 py-2 text-sm text-gray-700">
                                    {desgloseMuestras(c).map((d) => d.tipo).filter(Boolean).join(', ') || '—'}
                                </td>
                                <td className="px-3 py-2 text-sm text-gray-700">{c.cantidad}</td>
                                <td className="px-3 py-2 text-sm text-gray-500">{c.notas || '—'}</td>
                                <td className="px-3 py-2 text-sm">
    
                                <div className="flex items-center gap-2">
                                    <EstadoAnalisis estado={c.diagnostico?.estado} />
                                    {emitido && (
                                        <button
                                            type="button"
                                            onClick={(e) => { e.stopPropagation(); setViendo(c); }}
                                            className="text-indigo-600 hover:text-indigo-900"
                                            title="Ver resultado"
                                            aria-label="Ver resultado"
                                        >
                                            <EyeIcon className="h-5 w-5" aria-hidden="true" />
                                        </button>
                                    )}
                                </div>
                                </td>
                                {editable && (
                                    <td className="px-2 py-2 text-right">
                                        {!c.diagnostico && (
                                            <button type="button" onClick={() => quitarExistente(c)} className="text-red-600 hover:text-red-900" title="Quitar">✕</button>
                                        )}
                                    </td>
                                )}
                            </tr>
                        );
                    })}
                    {nuevos.map((c, i) => {
                        const tipos = servicioDe(c.servicio_id)?.tipos_muestra ?? [];
                        return (
                            <tr key={`n${i}`} className="bg-indigo-50/40">
                                <td className="px-3 py-2">
                                    <ComboboxSelect
                                        value={c.servicio_id}
                                        onChange={(v) => cambiar(i, 'servicio_id', v)}
                                        options={opciones}
                                        placeholder="Elige el análisis"
                                    />
                                    {servicioDe(c.servicio_id)?.area?.nombre && (
                                        <span className="mt-0.5 block text-xs text-gray-500">{servicioDe(c.servicio_id).area.nombre}</span>
                                    )}
                                    <InputError message={error(i, 'servicio_id')} className="mt-1" />
                                </td>
                                <td className="px-3 py-2">
                                    <select value={c.tipo_muestra_id} disabled={tipos.length === 0}
                                        onChange={(e) => cambiar(i, 'tipo_muestra_id', e.target.value)} className={celda}>
                                        <option value="">—</option>
                                        {tipos.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
                                    </select>
                                    <InputError message={error(i, 'tipo_muestra_id')} className="mt-1" />
                                </td>
                                <td className="px-3 py-2">
                                    <input type="number" min="1" value={c.cantidad}
                                        onChange={(e) => cambiar(i, 'cantidad', e.target.value)} className={celda} />
                                    <InputError message={error(i, 'cantidad')} className="mt-1" />
                                </td>
                                <td className="px-3 py-2">
                                    <input type="text" maxLength={1000} value={c.notas}
                                        onChange={(e) => cambiar(i, 'notas', e.target.value)} className={celda} />
                                </td>
                                <td className="px-3 py-2 text-xs text-indigo-700">Nuevo</td>
                                <td className="px-2 py-2 text-right">
                                    <button type="button" onClick={() => onChange(nuevos.filter((_, j) => j !== i))}
                                        className="text-red-600 hover:text-red-900" title="Quitar">✕</button>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
            {editable && (
                <button
                    type="button"
                    onClick={() => onChange([...nuevos, complementarioVacio()])}
                    className="mt-2 rounded-md border border-gray-300 px-3 py-1 text-sm text-gray-600 hover:bg-gray-50"
                >
                    Agregar análisis complementario
                </button>
            )}
            {nuevos.length > 0 && (
                <p className="mt-1 text-xs text-gray-500">Los análisis nuevos se registran al guardar o emitir.</p>
            )}

            <Modal show={viendo !== null} onClose={() => setViendo(null)} maxWidth="2xl">
                {viendo && <ResultadoComplementario complementario={viendo} onClose={() => setViendo(null)} />}
            </Modal>
        </div>
    );
}

/** "2026-08-25" (o con hora) → "25/08/2026". */
function formatFecha(valor) {
    if (!valor) return '—';
    const [y, m, d] = String(valor).slice(0, 10).split('-');
    return y && m && d ? `${d}/${m}/${y}` : String(valor);
}

/** Resultado emitido de un complementario, de sólo lectura. */
function ResultadoComplementario({ complementario, onClose }) {
    const { servicio, diagnostico } = complementario;

    return (
        <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-800">
                {servicio?.siglas && <span className="mr-1 text-gray-500">{servicio.siglas}</span>}
                {servicio?.descripcion}
            </h3>
            {servicio?.area?.nombre && <p className="text-sm text-gray-500">{servicio.area.nombre}</p>}

            <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                <div>
                    <dt className="text-xs font-medium uppercase tracking-wider text-gray-500">Realización</dt>
                    <dd className="mt-0.5 text-gray-900">{formatFecha(diagnostico.fecha_realizacion)}</dd>
                </div>
                <div>
                    <dt className="text-xs font-medium uppercase tracking-wider text-gray-500">Emisión</dt>
                    <dd className="mt-0.5 text-gray-900">{formatFecha(diagnostico.fecha_emision)}</dd>
                </div>
                <div>
                    <dt className="text-xs font-medium uppercase tracking-wider text-gray-500">Emitió</dt>
                    <dd className="mt-0.5 text-gray-900">{diagnostico.emisor?.name ?? '—'}</dd>
                </div>
            </dl>

            <ResumenDiagnostico diagnostico={diagnostico} servicio={servicio} />

            <div className="mt-6 flex justify-end">
                <button
                    type="button"
                    onClick={onClose}
                    className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                    Cerrar
                </button>
            </div>
        </div>
    );
}
