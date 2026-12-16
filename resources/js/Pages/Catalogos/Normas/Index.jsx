import AccionesFila, { BotonIcono } from '@/Components/Catalogo/AccionesFila';
import BotonImprimirLista from '@/Components/Catalogo/BotonImprimirLista';
import { filaVer, usePermisos } from '@/Components/Catalogo/catalogo';
import MensajesFlash from '@/Components/Catalogo/MensajesFlash';
import { CheckCircleIcon, NoSymbolIcon } from '@heroicons/react/24/outline';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { textoPlano } from '@/Components/EditorFormato';

export default function Index({ normas, filtros = {} }) {
    const permisos = usePermisos('normas');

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


    const inputClass = 'block w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand';

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">Normas</h2>
                    <div className="flex items-center gap-2">
                        <BotonImprimirLista modulo="normas" />
                        <Link
                            href={route('normas.create')}
                            className="rounded-md bg-brand px-4 py-2 text-sm text-white hover:bg-brand-hover"
                        >
                            Nueva norma
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Normas" />

            <div className="py-12">
                <div className="mx-auto max-w-5xl sm:px-6 lg:px-8">
                    <MensajesFlash />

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
                                    <tr key={norma.id} {...filaVer(route('normas.show', norma.id))}>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{norma.nombre}</td>
                                        <td className="max-w-md px-6 py-4 text-sm text-gray-600">
                                            {norma.descripcion
                                                ? <p className="line-clamp-2" title={textoPlano(norma.descripcion)} dangerouslySetInnerHTML={{ __html: norma.descripcion }} />
                                                : <p>—</p>}
                                        </td>
                                        <td className="px-6 py-4 text-center text-sm text-gray-700">{norma.servicios_count}</td>
                                        <td className="px-6 py-4 text-center text-sm">
                                            <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${norma.activo ? 'bg-green-50 text-green-700 ring-1 ring-inset ring-green-200' : 'bg-gray-100 text-gray-600 ring-1 ring-inset ring-gray-200'}`}>
                                                {norma.activo ? 'Activa' : 'Inactiva'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3 text-right text-sm">
                                            <AccionesFila
                                                verHref={route('normas.show', norma.id)}
                                                editarHref={route('normas.edit', norma.id)}
                                                eliminarHref={route('normas.destroy', norma.id)}
                                                descripcion={`la norma "${norma.nombre}"`}
                                                bloqueos={norma.bloqueos_eliminar}
                                                permisos={permisos}
                                            >
                                                {permisos.editar && (
                                                    <BotonIcono
                                                        icono={norma.activo ? NoSymbolIcon : CheckCircleIcon}
                                                        titulo={norma.activo ? 'Desactivar' : 'Activar'}
                                                        onClick={() => toggleActivo(norma)}
                                                        className={norma.activo ? 'text-amber-600 hover:bg-amber-50 hover:text-amber-800' : 'text-green-600 hover:bg-green-50 hover:text-green-800'}
                                                    />
                                                )}
                                            </AccionesFila>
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
