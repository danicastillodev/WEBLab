import DatePickerInput from '@/Components/DatePickerInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const moneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

// La fecha llega como aaaa-mm-dd; se arma a mano para no desfasarla un día por la zona horaria.
function fecha(valor) {
    if (!valor) return '—';
    const [y, m, d] = valor.slice(0, 10).split('-');
    return `${d}/${m}/${y}`;
}

export default function Index({ notas, filtros, puede: permisos }) {
    const { flash } = usePage().props;

    /* ── Cancelar (conserva la nota y su folio, con motivo) ── */
    const [notaACancelar, setNotaACancelar] = useState(null);
    const [motivo, setMotivo] = useState('');
    const [errorMotivo, setErrorMotivo] = useState('');
    const [cancelando, setCancelando] = useState(false);

    function abrirCancelar(nota) {
        setNotaACancelar(nota);
        setMotivo('');
        setErrorMotivo('');
    }

    function confirmarCancelar(e) {
        e.preventDefault();
        router.patch(route('notas-abono.cancelar', notaACancelar.id), { motivo_cancelacion: motivo }, {
            preserveScroll: true,
            onStart: () => setCancelando(true),
            onFinish: () => setCancelando(false),
            onSuccess: () => setNotaACancelar(null),
            onError: (errs) => setErrorMotivo(errs.motivo_cancelacion ?? 'No se pudo cancelar la nota de abono.'),
        });
    }

    const [form, setForm] = useState({
        buscar: filtros.buscar ?? '',
        fecha_desde: filtros.fecha_desde ?? '',
        fecha_hasta: filtros.fecha_hasta ?? '',
        cancelada: filtros.cancelada ?? '',
    });

    function setCampo(campo, valor) {
        setForm((prev) => ({ ...prev, [campo]: valor }));
    }

    function buscar(e) {
        e.preventDefault();
        router.get(route('notas-abono.index'), form, { preserveState: true, replace: true });
    }

    function limpiar() {
        const vacio = { buscar: '', fecha_desde: '', fecha_hasta: '', cancelada: '' };
        setForm(vacio);
        router.get(route('notas-abono.index'), vacio, { preserveState: true, replace: true });
    }

    function goToPage(url) {
        if (!url) return;
        const page = new URL(url).searchParams.get('page');
        router.get(route('notas-abono.index'), { ...filtros, page }, { preserveState: true, replace: true });
    }

    const inputClass = 'block w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand';
    const thClass = 'px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500';

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">Notas de abono - Listado</h2>
                    {permisos.crear && (
                        <Link
                            href={route('notas-abono.create')}
                            className="rounded-md bg-brand px-4 py-2 text-sm text-white hover:bg-brand-hover"
                        >
                            Nueva nota de abono
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Notas de abono" />

            <div className="py-12">
                <div className="mx-auto max-w-6xl sm:px-6 lg:px-8">
                    {flash?.success && (
                        <div className="mb-4 rounded-md bg-green-50 px-4 py-3 text-sm text-green-700">
                            {flash.success}
                        </div>
                    )}
                    {flash?.error && (
                        <div className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
                            {flash.error}
                        </div>
                    )}

                    <form onSubmit={buscar} className="mb-4 rounded-lg bg-white p-4 shadow-sm">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                            <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Buscar</label>
                                <input
                                    type="text"
                                    value={form.buscar}
                                    onChange={(e) => setCampo('buscar', e.target.value)}
                                    placeholder="Folio, cliente, RFC o concepto"
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Desde</label>
                                <DatePickerInput
                                    value={form.fecha_desde}
                                    onChange={(v) => setCampo('fecha_desde', v)}
                                    className="w-full px-3 py-1.5 text-sm"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Hasta</label>
                                <DatePickerInput
                                    value={form.fecha_hasta}
                                    onChange={(v) => setCampo('fecha_hasta', v)}
                                    className="w-full px-3 py-1.5 text-sm"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Status</label>
                                <select value={form.cancelada} onChange={(e) => setCampo('cancelada', e.target.value)} className={inputClass}>
                                    <option value="">Todas</option>
                                    <option value="0">Activas</option>
                                    <option value="1">Canceladas</option>
                                </select>
                            </div>
                        </div>
                        <div className="mt-3 flex gap-2">
                            <button
                                type="submit"
                                className="rounded-md bg-brand px-4 py-1.5 text-sm font-medium text-white hover:bg-brand-hover"
                            >
                                Buscar
                            </button>
                            <button
                                type="button"
                                onClick={limpiar}
                                className="rounded-md border border-gray-300 px-4 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                            >
                                Limpiar
                            </button>
                        </div>
                    </form>

                    <div className="overflow-x-auto bg-white shadow-sm sm:rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className={thClass}>Folio</th>
                                    <th className={thClass}>Fecha</th>
                                    <th className={thClass}>Cliente</th>
                                    <th className={thClass}>Concepto</th>
                                    <th className={thClass}>Tipo de pago</th>
                                    <th className={thClass}>Usuario</th>
                                    <th className={`${thClass} text-right`}>Total</th>
                                    <th className={thClass}>Status</th>
                                    <th className={thClass}><span className="sr-only">Acciones</span></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {notas.data.length === 0 && (
                                    <tr>
                                        <td colSpan={9} className="px-6 py-4 text-center text-sm text-gray-500">
                                            No se encontraron notas de abono con los filtros seleccionados.
                                        </td>
                                    </tr>
                                )}
                                {notas.data.map((nota) => (
                                    <tr key={nota.id} className={nota.cancelada ? 'bg-gray-50 text-gray-400' : ''}>
                                        <td className="px-6 py-4 font-mono text-sm font-medium text-gray-900">{nota.folio}</td>
                                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{fecha(nota.fecha)}</td>
                                        <td className="px-6 py-4 text-sm text-gray-900">
                                            {nota.cliente?.nombre ?? '—'}
                                            {nota.cliente?.rfc && <div className="font-mono text-xs text-gray-400">{nota.cliente.rfc}</div>}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{nota.concepto}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{nota.tipo_pago}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{nota.creado_por?.name ?? '—'}</td>
                                        <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium text-gray-900">
                                            {moneda.format(nota.total)}
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            {nota.cancelada ? (
                                                <span
                                                    className="cursor-help rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700"
                                                    title={`Motivo: ${nota.motivo_cancelacion}`}
                                                >
                                                    Cancelada
                                                </span>
                                            ) : (
                                                <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">Activa</span>
                                            )}
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                                            {permisos.cancelar && !nota.cancelada && (
                                                <button
                                                    type="button"
                                                    onClick={() => abrirCancelar(nota)}
                                                    className="inline-flex items-center text-amber-600 hover:text-amber-800"
                                                    title="Cancelar nota de abono"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 0 0 5.636 5.636m12.728 12.728A9 9 0 0 1 5.636 5.636m12.728 12.728L5.636 5.636" />
                                                    </svg>
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {notas.links.length > 3 && (
                            <div className="flex justify-center gap-1 border-t px-6 py-4">
                                {notas.links.map((link, i) => (
                                    <button
                                        key={i}
                                        onClick={() => goToPage(link.url)}
                                        disabled={!link.url}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                        className={`rounded px-3 py-1 text-sm ${link.active ? 'bg-brand text-white' : 'text-gray-600 hover:bg-gray-100'} ${!link.url ? 'cursor-default opacity-40' : ''}`}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {notaACancelar && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <form onSubmit={confirmarCancelar} className="mx-4 w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
                        <h3 className="text-lg font-semibold text-gray-900">Cancelar nota de abono folio {notaACancelar.folio}</h3>
                        <p className="mt-2 text-sm text-gray-600">
                            La nota se conserva en el listado como cancelada, con su folio.
                        </p>
                        <label className="mt-4 block text-sm font-medium text-gray-700" htmlFor="motivo_cancelacion">
                            Motivo de la cancelación <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            id="motivo_cancelacion"
                            value={motivo}
                            onChange={(e) => setMotivo(e.target.value)}
                            rows={3}
                            maxLength={1000}
                            autoFocus
                            className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        />
                        {errorMotivo && <p className="mt-1 text-sm text-red-600">{errorMotivo}</p>}
                        <div className="mt-4 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setNotaACancelar(null)}
                                className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                Volver
                            </button>
                            <button
                                type="submit"
                                disabled={cancelando}
                                className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                            >
                                Cancelar nota de abono
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
