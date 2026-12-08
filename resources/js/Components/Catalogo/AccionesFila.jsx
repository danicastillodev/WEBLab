import { EyeIcon, PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline';
import { Link } from '@inertiajs/react';
import { confirmarEliminar } from './catalogo';

const base = 'inline-flex h-8 w-8 items-center justify-center rounded-md transition focus:outline-none focus:ring-2 focus:ring-indigo-500';

/**
 * Botón de icono para acciones extra de una fila (p. ej. activar/desactivar).
 */
export function BotonIcono({ icono: Icono, titulo, onClick, className = 'text-gray-500 hover:bg-gray-100 hover:text-gray-800' }) {
    return (
        <button type="button" onClick={onClick} title={titulo} aria-label={titulo} className={`${base} ${className}`}>
            <Icono className="h-5 w-5" aria-hidden="true" />
        </button>
    );
}

/**
 * Acciones Ver / Editar / Eliminar de una fila de catálogo, con iconos.
 * Eliminar aparece deshabilitado cuando el registro tiene asociaciones.
 */
export default function AccionesFila({
    verHref,
    editarHref,
    eliminarHref,
    descripcion,
    bloqueos = [],
    permisos = {},
    children,
}) {
    const bloqueado = bloqueos.length > 0;

    return (
        <div className="flex items-center justify-end gap-1 whitespace-nowrap">
            {children}
            {verHref && (
                <Link href={verHref} title="Ver" aria-label="Ver" className={`${base} text-gray-500 hover:bg-gray-100 hover:text-gray-800`}>
                    <EyeIcon className="h-5 w-5" aria-hidden="true" />
                </Link>
            )}
            {editarHref && permisos.editar !== false && (
                <Link href={editarHref} title="Editar" aria-label="Editar" className={`${base} text-indigo-600 hover:bg-indigo-50 hover:text-indigo-800`}>
                    <PencilSquareIcon className="h-5 w-5" aria-hidden="true" />
                </Link>
            )}
            {eliminarHref && permisos.eliminar !== false && (
                <button
                    type="button"
                    onClick={() => !bloqueado && confirmarEliminar({ href: eliminarHref, descripcion })}
                    disabled={bloqueado}
                    title={bloqueado ? `No se puede eliminar: tiene ${bloqueos.join(', ')} asociados` : 'Eliminar'}
                    aria-label="Eliminar"
                    className={`${base} ${bloqueado ? 'cursor-not-allowed text-gray-300' : 'text-red-600 hover:bg-red-50 hover:text-red-800'}`}
                >
                    <TrashIcon className="h-5 w-5" aria-hidden="true" />
                </button>
            )}
        </div>
    );
}
