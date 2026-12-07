import { router } from '@inertiajs/react';
import { useState } from 'react';

/**
 * Caja de búsqueda para los listados de catálogos.
 *
 * Con `ruta` envía `?buscar=` al índice del catálogo (búsqueda en el servidor,
 * respeta la paginación). Con `onBuscar` sólo avisa el texto, para listados
 * que ya traen todos sus registros y filtran en el navegador.
 */
export default function BuscadorCatalogo({ ruta, valorInicial = '', placeholder = 'Buscar…', onBuscar }) {
    const [texto, setTexto] = useState(valorInicial ?? '');

    function enviar(valor) {
        if (onBuscar) {
            onBuscar(valor);
            return;
        }

        const params = valor.trim() ? { buscar: valor.trim() } : {};
        router.get(route(ruta), params, { preserveState: true, replace: true });
    }

    function buscar(e) {
        e.preventDefault();
        enviar(texto);
    }

    function limpiar() {
        setTexto('');
        enviar('');
    }

    return (
        <form onSubmit={buscar} className="mb-4 rounded-lg bg-white p-4 shadow-sm">
            <label className="mb-1 block text-xs font-medium text-gray-600">Buscar</label>
            <div className="flex flex-col gap-2 sm:flex-row">
                <input
                    type="text"
                    value={texto}
                    onChange={(e) => {
                        setTexto(e.target.value);
                        if (onBuscar) onBuscar(e.target.value);
                    }}
                    placeholder={placeholder}
                    className="block w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                />
                <div className="flex gap-2">
                    {!onBuscar && (
                        <button
                            type="submit"
                            className="rounded-md bg-brand px-4 py-1.5 text-sm font-medium text-white hover:bg-brand-hover"
                        >
                            Buscar
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={limpiar}
                        className="rounded-md border border-gray-300 px-4 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                    >
                        Limpiar
                    </button>
                </div>
            </div>
        </form>
    );
}
