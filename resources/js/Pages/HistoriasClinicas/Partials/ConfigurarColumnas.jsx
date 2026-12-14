import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { router } from '@inertiajs/react';
import { useState } from 'react';

/**
 * Botón "Columnas" del listado de historias clínicas: el usuario elige qué
 * columnas ver y en qué orden. Se guarda en sus preferencias, así que cada
 * usuario tiene su propio listado.
 */
export default function ConfigurarColumnas({ disponibles, visibles }) {
    const [abierto, setAbierto] = useState(false);
    const [borrador, setBorrador] = useState([]);
    const [guardando, setGuardando] = useState(false);

    // Visibles primero, en su orden; después las ocultas en el orden por defecto.
    function abrir() {
        const etiqueta = Object.fromEntries(disponibles.map((c) => [c.clave, c.etiqueta]));
        setBorrador([
            ...visibles.map((clave) => ({ clave, etiqueta: etiqueta[clave], visible: true })),
            ...disponibles
                .filter((c) => !visibles.includes(c.clave))
                .map((c) => ({ clave: c.clave, etiqueta: c.etiqueta, visible: false })),
        ]);
        setAbierto(true);
    }

    function alternar(i) {
        setBorrador((prev) => prev.map((c, j) => (j === i ? { ...c, visible: !c.visible } : c)));
    }

    function mover(i, paso) {
        setBorrador((prev) => {
            const destino = i + paso;
            if (destino < 0 || destino >= prev.length) return prev;
            const nuevo = [...prev];
            [nuevo[i], nuevo[destino]] = [nuevo[destino], nuevo[i]];
            return nuevo;
        });
    }

    function enviar(datos) {
        setGuardando(true);
        router.patch(route('historias-clinicas.preferencias-listado'), datos, {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => setAbierto(false),
            onFinish: () => setGuardando(false),
        });
    }

    const seleccionadas = borrador.filter((c) => c.visible).map((c) => c.clave);

    return (
        <>
            <button
                type="button"
                onClick={abrir}
                className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 shadow-sm hover:bg-gray-50"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 4.5v15m6-15v15m-10.875 0h15.75c.621 0 1.125-.504 1.125-1.125V5.625c0-.621-.504-1.125-1.125-1.125H4.125C3.504 4.5 3 5.004 3 5.625v12.75c0 .621.504 1.125 1.125 1.125Z" />
                </svg>
                Columnas
            </button>

            <Modal show={abierto} onClose={() => setAbierto(false)} maxWidth="md">
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900">Columnas del listado</h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Marca las columnas que quieres ver y acomódalas con las flechas. Solo cambia tu listado.
                    </p>

                    <ul className="mt-4 divide-y divide-gray-100 rounded-md border border-gray-200">
                        {borrador.map((columna, i) => (
                            <li key={columna.clave} className="flex items-center gap-3 px-3 py-2">
                                <input
                                    id={`columna-${columna.clave}`}
                                    type="checkbox"
                                    checked={columna.visible}
                                    onChange={() => alternar(i)}
                                    className="rounded border-gray-300 text-brand focus:ring-brand"
                                />
                                <label htmlFor={`columna-${columna.clave}`} className={`flex-1 text-sm ${columna.visible ? 'text-gray-900' : 'text-gray-400'}`}>
                                    {columna.etiqueta}
                                </label>
                                <button
                                    type="button"
                                    onClick={() => mover(i, -1)}
                                    disabled={i === 0}
                                    className="rounded px-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-30"
                                    aria-label={`Subir ${columna.etiqueta}`}
                                >
                                    ↑
                                </button>
                                <button
                                    type="button"
                                    onClick={() => mover(i, 1)}
                                    disabled={i === borrador.length - 1}
                                    className="rounded px-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-30"
                                    aria-label={`Bajar ${columna.etiqueta}`}
                                >
                                    ↓
                                </button>
                            </li>
                        ))}
                    </ul>

                    {seleccionadas.length === 0 && (
                        <p className="mt-2 text-sm text-red-600">Elige al menos una columna.</p>
                    )}

                    <div className="mt-6 flex items-center justify-between gap-3">
                        <button
                            type="button"
                            onClick={() => enviar({ restablecer: true })}
                            disabled={guardando}
                            className="text-sm text-gray-500 underline hover:text-gray-700"
                        >
                            Restablecer
                        </button>
                        <div className="flex gap-3">
                            <SecondaryButton onClick={() => setAbierto(false)}>Cancelar</SecondaryButton>
                            <PrimaryButton
                                onClick={() => enviar({ columnas: seleccionadas })}
                                disabled={guardando || seleccionadas.length === 0}
                            >
                                Guardar
                            </PrimaryButton>
                        </div>
                    </div>
                </div>
            </Modal>
        </>
    );
}
