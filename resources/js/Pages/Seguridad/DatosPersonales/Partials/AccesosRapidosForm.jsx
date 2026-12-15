import PrimaryButton from '@/Components/PrimaryButton';
import { accesosElegidos, accesosPermitidos, COLORES } from '@/utils/accesosRapidos';
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';

// Máximo de accesos en el inicio: más allá de dos filas dejan de ser "rápidos".
const MAXIMO = 9;

function Ficha({ acceso, tam = 'h-9 w-9' }) {
    const { icono: Icono, color } = acceso;
    return (
        <span className={`flex ${tam} shrink-0 items-center justify-center rounded-lg ${(COLORES[color] ?? COLORES.indigo).ficha}`}>
            <Icono className="h-5 w-5" aria-hidden="true" />
        </span>
    );
}

/**
 * Tarjeta de Datos personales donde el usuario elige qué accesos rápidos ve
 * en su página de inicio y en qué orden. Sólo se ofrecen los que sus
 * permisos le dejan usar.
 */
export default function AccesosRapidosForm({ elegidos, porDefecto }) {
    const { auth } = usePage().props;
    const permitidos = accesosPermitidos(auth);

    const inicial = accesosElegidos(auth, elegidos).map((a) => a.clave);
    const [seleccion, setSeleccion] = useState(inicial);
    const [guardando, setGuardando] = useState(false);

    const porClave = Object.fromEntries(permitidos.map((a) => [a.clave, a]));
    const disponibles = permitidos.filter((a) => !seleccion.includes(a.clave));
    const secciones = [...new Set(disponibles.map((a) => a.seccion))];
    const cambiado = seleccion.join() !== inicial.join();
    const lleno = seleccion.length >= MAXIMO;
    const esPorDefecto = accesosElegidos(auth, porDefecto).map((a) => a.clave).join() === seleccion.join();

    const agregar = (clave) => setSeleccion((s) => (s.length >= MAXIMO ? s : [...s, clave]));
    const quitar = (clave) => setSeleccion((s) => s.filter((c) => c !== clave));
    const mover = (i, paso) => setSeleccion((s) => {
        const destino = i + paso;
        if (destino < 0 || destino >= s.length) return s;
        const nueva = [...s];
        [nueva[i], nueva[destino]] = [nueva[destino], nueva[i]];
        return nueva;
    });

    function enviar(datos) {
        setGuardando(true);
        router.put(route('datos-personales.update-accesos-rapidos'), datos, {
            preserveScroll: true,
            onFinish: () => setGuardando(false),
        });
    }

    function restablecer() {
        setSeleccion(accesosElegidos(auth, porDefecto).map((a) => a.clave));
        enviar({ restablecer: true });
    }

    const botonIcono = 'rounded-md p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:pointer-events-none disabled:opacity-30';

    return (
        <div id="accesos-rapidos" className="scroll-mt-6 overflow-hidden bg-white p-6 shadow-sm sm:rounded-lg">
            <header>
                <h3 className="text-lg font-medium text-gray-900">Accesos rápidos del inicio</h3>
                <p className="mt-1 text-sm text-gray-600">
                    Elige las pantallas que quieres tener a un clic en tu página de inicio y acomódalas
                    en el orden en que aparecerán. Sólo cambia tu inicio.
                </p>
            </header>

            {/* Elegidos */}
            <div className="mt-6">
                <div className="mb-2 flex items-baseline justify-between">
                    <h4 className="text-sm font-semibold text-gray-700">En tu inicio</h4>
                    <span className={`text-xs ${lleno ? 'font-medium text-amber-700' : 'text-gray-400'}`}>
                        {seleccion.length} de {MAXIMO}
                    </span>
                </div>

                {seleccion.length > 0 ? (
                    <ol className="divide-y divide-gray-100 rounded-lg border border-gray-200">
                        {seleccion.map((clave, i) => {
                            const acceso = porClave[clave];
                            return (
                                <li key={clave} className="flex items-center gap-3 px-3 py-2 motion-safe:animate-desplegar">
                                    <span className="w-4 text-right text-xs font-medium text-gray-400">{i + 1}</span>
                                    <Ficha acceso={acceso} />
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm font-medium text-gray-900">{acceso.titulo}</span>
                                        <span className="block truncate text-xs text-gray-500">{acceso.seccion}</span>
                                    </span>
                                    <span className="flex shrink-0 items-center">
                                        <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} className={botonIcono} aria-label={`Subir ${acceso.titulo}`} title="Subir">
                                            <ArrowUpIcon className="h-4 w-4" aria-hidden="true" />
                                        </button>
                                        <button type="button" onClick={() => mover(i, 1)} disabled={i === seleccion.length - 1} className={botonIcono} aria-label={`Bajar ${acceso.titulo}`} title="Bajar">
                                            <ArrowDownIcon className="h-4 w-4" aria-hidden="true" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => quitar(clave)}
                                            className={`${botonIcono} hover:!bg-red-50 hover:!text-red-600`}
                                            aria-label={`Quitar ${acceso.titulo}`}
                                            title="Quitar"
                                        >
                                            <XMarkIcon className="h-4 w-4" aria-hidden="true" />
                                        </button>
                                    </span>
                                </li>
                            );
                        })}
                    </ol>
                ) : (
                    <p className="rounded-lg border border-dashed border-gray-300 px-4 py-5 text-center text-sm text-gray-500">
                        Tu inicio no mostrará accesos rápidos. Agrega alguno de la lista de abajo.
                    </p>
                )}
            </div>

            {/* Disponibles */}
            {disponibles.length > 0 && (
                <div className="mt-6">
                    <h4 className="mb-2 text-sm font-semibold text-gray-700">Disponibles</h4>
                    {lleno && (
                        <p className="mb-2 text-xs text-amber-700">
                            Llegaste al máximo de {MAXIMO}; quita uno para agregar otro.
                        </p>
                    )}
                    <div className="space-y-4">
                        {secciones.map((seccion) => (
                            <div key={seccion}>
                                <p className="mb-1.5 text-xs font-medium uppercase tracking-wider text-gray-400">{seccion}</p>
                                <div className="grid gap-2 sm:grid-cols-2">
                                    {disponibles.filter((a) => a.seccion === seccion).map((acceso) => (
                                        <button
                                            key={acceso.clave}
                                            type="button"
                                            onClick={() => agregar(acceso.clave)}
                                            disabled={lleno}
                                            className="group flex items-center gap-3 rounded-lg border border-gray-200 px-3 py-2 text-left transition hover:border-indigo-300 hover:bg-indigo-50/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-gray-200 disabled:hover:bg-transparent"
                                        >
                                            <Ficha acceso={acceso} tam="h-8 w-8" />
                                            <span className="min-w-0 flex-1 truncate text-sm text-gray-700">{acceso.titulo}</span>
                                            <PlusIcon className="h-4 w-4 shrink-0 text-gray-400 transition group-hover:text-indigo-600" aria-hidden="true" />
                                            <span className="sr-only">Agregar</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="mt-6 flex items-center justify-between gap-3">
                <button
                    type="button"
                    onClick={restablecer}
                    disabled={guardando || esPorDefecto}
                    className="text-sm text-gray-500 underline hover:text-gray-700 disabled:no-underline disabled:opacity-40"
                >
                    Restablecer predeterminados
                </button>
                <div className="flex items-center gap-3">
                    {cambiado && <span className="text-xs text-amber-700">Cambios sin guardar</span>}
                    <PrimaryButton
                        type="button"
                        onClick={() => enviar({ accesos: seleccion })}
                        disabled={guardando || !cambiado}
                    >
                        Guardar accesos
                    </PrimaryButton>
                </div>
            </div>
        </div>
    );
}
