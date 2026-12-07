import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ normas, filtros = {} }) {
    const { flash } = usePage().props;

    const [form, setForm] = useState({
        buscar: filtros.buscar ?? '',
        estado: filtros.estado ?? 'todos',
    });

    function buscar(e) {
        e.preventDefault();
        router.get(route('normas.index'), form, { preserveState: true, replace: true });
    }

    function limpiar() {
        const vacio = { buscar: '', estado: 'todos' };
        setForm(vacio);
        router.get(route('normas.index'), vacio, { preserveState: true, replace: true });
    }

    function toggleActivo(norma) {
        const accion = norma.activo ? 'Desactivar' : 'Activar';
        const aviso = norma.activo ? '\nDejará de ofrecerse al dar de alta o modificar análisis.' : '';
        if (confirm(`¿${accion} la norma "${norma.nombre}"?${aviso}`)) {
            router.patch(route('normas.update-activo', norma.id), {}, { preserveScroll: true });
        }
    }

    function eliminar(norma) {
        if (confirm(`¿Eliminar la norma "${norma.nombre}"?`)) {
            router.delete(route('normas.destroy', norma.id), { preserveScroll: true });
        }
    }

    const inputClass = 'block w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand';

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">Normas</h2>
                    <Link
                        href={route('normas.create')}
                        className="rounded-md bg-brand px-4 py-2 text-sm text-white hover:bg-brand-hover"
                    >
                        Nueva norma
                    </Link>
                </div>
            }
        >
            <Head title="Normas" />

            <div className="py-12">
                <div className="mx-auto max-w-5xl sm:px-6 lg:px-8">
                    {flash?.success && (
                        <div className="mb-4 rounded-md bg-green-50 px-4 py-3 text-sm text-green-700">{flash.success}</div>
                    )}
                    {flash?.error && (
                        <div className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{flash.error}</div>
                    )}

                    <form onSubmit={buscar} className="mb-4 rounded-lg bg-white p-4 shadow-sm">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                            <div className="sm:col-span-3">
                                <label className="mb-1 block text-xs font-medium text-gray-600">Buscar</label>
                                <input
                                    type="search"
                                    value={form.buscar}
                                    onChange={(e) => setForm((f) => ({ ...f, buscar: e.target.value }))}
                                    placeholder="Nombre o descripción de la norma"
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Status</label>
                                <select
                                    value={form.estado}
                                    onChange={(e) => setForm((f) => ({ ...f, estado: e.target.value }))}
                                    className={inputClass}
                                >
                                    <option value="todos">Todas</option>
                                    <option value="activos">Activas</option>
                                    <option value="inactivos">Inactivas</option>
                                </select>
                            </div>
                        </div>
                        <div className="mt-3 flex gap-2">
                            <button type="submit" className="rounded-md bg-brand px-4 py-1.5 text-sm font-medium text-white hover:bg-brand-hover">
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

                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Nombre</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Descripción</th>
                                    <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">Análisis</th>
                                    <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">Status</th>
                                    <th className="px-6 py-3" />
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {normas.data.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">
                                            {filtros.buscar || filtros.estado !== 'todos'
                                                ? 'Ninguna norma coincide con la búsqueda.'
                                                : 'Aún no hay normas registradas.'}
                                        </td>
                                    </tr>
                                )}
                                {normas.data.map((norma) => (
                                    <tr key={norma.id}>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{norma.nombre}</td>
                                        <td className="max-w-md px-6 py-4 text-sm text-gray-600">
                                            <p className="line-clamp-2" title={norma.descripcion ?? ''}>{norma.descripcion || '—'}</p>
                                        </td>
                                        <td className="px-6 py-4 text-center text-sm text-gray-700">{norma.servicios_count}</td>
                                        <td className="px-6 py-4 text-center text-sm">
                                            <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${norma.activo ? 'bg-green-50 text-green-700 ring-1 ring-inset ring-green-200' : 'bg-gray-100 text-gray-600 ring-1 ring-inset ring-gray-200'}`}>
                                                {norma.activo ? 'Activa' : 'Inactiva'}
                                            </span>
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                                            <Link href={route('normas.edit', norma.id)} className="mr-4 text-indigo-600 hover:text-indigo-900">
                                                Editar
                                            </Link>
                                            <button
                                                onClick={() => toggleActivo(norma)}
                                                className={`mr-4 ${norma.activo ? 'text-amber-600 hover:text-amber-800' : 'text-green-600 hover:text-green-800'}`}
                                            >
                                                {norma.activo ? 'Desactivar' : 'Activar'}
                                            </button>
                                            {norma.servicios_count === 0 ? (
                                                <button onClick={() => eliminar(norma)} className="text-red-600 hover:text-red-900">
                                                    Eliminar
                                                </button>
                                            ) : (
                                                <span
                                                    className="cursor-not-allowed text-gray-300"
                                                    title="No se puede eliminar: está asignada a uno o más análisis."
                                                >
                                                    Eliminar
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {normas.links.length > 3 && (
                            <div className="flex justify-center gap-1 border-t px-6 py-4">
                                {normas.links.map((link, i) => (
                                    <Link
                                        key={i}
                                        href={link.url ?? '#'}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                        className={`rounded px-3 py-1 text-sm ${link.active ? 'bg-brand text-white' : 'text-gray-600 hover:bg-gray-100'} ${!link.url ? 'pointer-events-none opacity-40' : ''}`}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
