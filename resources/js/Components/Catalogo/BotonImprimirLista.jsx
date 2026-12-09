import { PrinterIcon } from '@heroicons/react/24/outline';
import { Link, usePage } from '@inertiajs/react';

/**
 * Botón de los listados de catálogo: abre la hoja para imprimir la lista
 * entera (todas las páginas). Si el listado está filtrado, imprime sólo lo que
 * coincide y lo dice en el botón.
 *
 * Los filtros se toman de la URL; `filtros` es para los listados que filtran
 * en el navegador sin cambiarla.
 */
export default function BotonImprimirLista({ modulo, filtros }) {
    const { url } = usePage();
    const aplicados = filtros ?? Object.fromEntries(new URLSearchParams(url.split('?')[1] ?? ''));
    const params = Object.fromEntries(
        Object.entries(aplicados).filter(([clave, valor]) => clave !== 'page' && valor !== '' && valor !== 'todos'),
    );

    return (
        <Link
            href={route(`${modulo}.imprimir`, params)}
            className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
            <PrinterIcon className="h-4 w-4" aria-hidden="true" />
            {Object.keys(params).length > 0 ? 'Imprimir lista filtrada' : 'Imprimir lista'}
        </Link>
    );
}
