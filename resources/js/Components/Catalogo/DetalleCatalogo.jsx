import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ArrowLeftIcon, PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline';
import { Head, Link } from '@inertiajs/react';
import { confirmarEliminar, usePermisos } from './catalogo';
import MensajesFlash from './MensajesFlash';

/**
 * Un dato de la ficha: etiqueta y valor. `ancho` ocupa las dos columnas.
 */
export function Dato({ etiqueta, children, ancho = false }) {
    const vacio = children === null || children === undefined || children === '';

    return (
        <div className={ancho ? 'sm:col-span-2' : ''}>
            <dt className="text-xs font-medium uppercase tracking-wider text-gray-500">{etiqueta}</dt>
            <dd className="mt-1 whitespace-pre-line text-sm text-gray-900">{vacio ? <span className="text-gray-400">—</span> : children}</dd>
        </div>
    );
}

/**
 * Sección con una lista de registros relacionados.
 */
export function SeccionLista({ titulo, elementos = [], render, vacio = 'Sin registros.' }) {
    return (
        <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
            <h3 className="border-b border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700">
                {titulo} <span className="font-normal text-gray-400">({elementos.length})</span>
            </h3>
            {elementos.length === 0 ? (
                <p className="px-6 py-4 text-sm text-gray-500">{vacio}</p>
            ) : (
                <ul className="max-h-80 divide-y divide-gray-100 overflow-y-auto">
                    {elementos.map((e, i) => (
                        <li key={e.id ?? i} className="px-6 py-2 text-sm text-gray-800">{render ? render(e) : e.nombre}</li>
                    ))}
                </ul>
            )}
        </div>
    );
}

/**
 * Pantalla "Ver" de un registro de catálogo: ficha con sus datos, cuántos
 * registros lo usan y los botones Modificar / Eliminar. Eliminar se deshabilita
 * si tiene asociaciones.
 */
export default function DetalleCatalogo({
    titulo,
    subtitulo,
    modulo,
    listadoHref,
    listadoEtiqueta = 'Volver al listado',
    editarHref,
    eliminarHref,
    descripcion,
    asociaciones = [],
    bloqueos = [],
    acciones,
    children,
    datos,
}) {
    const permisos = usePermisos(modulo);
    const bloqueado = bloqueos.length > 0;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                        <Link href={listadoHref} className="mb-1 inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800">
                            <ArrowLeftIcon className="h-3.5 w-3.5" /> {listadoEtiqueta}
                        </Link>
                        <h2 className="truncate text-xl font-semibold leading-tight text-gray-800">{titulo}</h2>
                        {subtitulo && <p className="text-sm text-gray-500">{subtitulo}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                        {acciones}
                        {editarHref && permisos.editar && (
                            <Link
                                href={editarHref}
                                className="inline-flex items-center gap-1.5 rounded-md bg-brand px-4 py-2 text-sm text-white hover:bg-brand-hover"
                            >
                                <PencilSquareIcon className="h-4 w-4" /> Modificar
                            </Link>
                        )}
                        {eliminarHref && permisos.eliminar && (
                            <button
                                type="button"
                                disabled={bloqueado}
                                onClick={() => confirmarEliminar({ href: eliminarHref, descripcion })}
                                title={bloqueado ? `No se puede eliminar: tiene ${bloqueos.join(', ')} asociados` : undefined}
                                className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm ${
                                    bloqueado
                                        ? 'cursor-not-allowed border border-gray-200 bg-gray-50 text-gray-400'
                                        : 'border border-red-200 bg-white text-red-600 hover:bg-red-50'
                                }`}
                            >
                                <TrashIcon className="h-4 w-4" /> Eliminar
                            </button>
                        )}
                    </div>
                </div>
            }
        >
            <Head title={titulo} />

            <div className="py-8">
                <div className="mx-auto max-w-5xl space-y-6 sm:px-6 lg:px-8">
                    <MensajesFlash />

                    {bloqueado && (
                        <div className="rounded-md bg-amber-50 px-4 py-3 text-sm text-amber-800">
                            No se puede eliminar: tiene {bloqueos.join(', ')} asociados. Primero hay que quitar esas asociaciones.
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        <div className="overflow-hidden bg-white p-6 shadow-sm sm:rounded-lg lg:col-span-2">
                            <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">{datos}</dl>
                        </div>

                        <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                            <h3 className="border-b border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700">Asociaciones</h3>
                            {asociaciones.length === 0 ? (
                                <p className="px-6 py-4 text-sm text-gray-500">Sin asociaciones.</p>
                            ) : (
                                <ul className="divide-y divide-gray-100">
                                    {asociaciones.map((a) => (
                                        <li key={a.etiqueta} className="flex items-center justify-between px-6 py-2.5 text-sm">
                                            <span className="text-gray-700">{a.etiqueta}</span>
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                    a.total > 0 ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-500'
                                                }`}
                                            >
                                                {a.total}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>

                    {children}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
