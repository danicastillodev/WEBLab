import EstadoBadge, { ESTADOS } from '@/Components/EstadoBadge';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Fragment, useEffect, useState } from 'react';
import { formatFecha, formatFechaHora } from '@/utils/fechas';
import ConfigurarColumnas from './Partials/ConfigurarColumnas';

// Etiquetas de "impreso"; el valor guardado es el de la columna del mismo nombre.
const IMPRESOS = {
    si: 'Sí',
    no: 'No',
    parcial: 'Parcial',
};

const ejercicioActual = String(new Date().getFullYear());

export default function Index({ historias, filtros, porDefecto = false, especies, columnasDisponibles, preferencias }) {
    const { flash, auth } = usePage().props;
    const [modalNumeroCaso, setModalNumeroCaso] = useState(flash?.numero_caso ?? null);
    const [modalNotaPago, setModalNotaPago] = useState(false);
    const historiaId = flash?.historia_id ?? null;
    const puedeCrearNotaPago = !!auth?.permisosGranulares?.['facturacion.agregar_facturas'];

    // Al cerrar el modal de impresión del ticket (sea con "Sí" o "No"), se
    // encadena la pregunta de si se desea crear una nota de pago para la
    // historia clínica recién guardada, siempre que el usuario pueda
    // facturar; si no, simplemente se queda en la lista.
    function cerrarModalTicket() {
        setModalNumeroCaso(null);
        if (puedeCrearNotaPago) {
            setModalNotaPago(true);
        }
    }

    const [form, setForm] = useState({
        fecha_desde: filtros.fecha_desde ?? '',
        fecha_hasta: filtros.fecha_hasta ?? '',
        propietario: filtros.propietario ?? '',
        numero_caso: filtros.numero_caso ?? '',
        especie_id:  filtros.especie_id  ?? '',
        ejercicio:   filtros.ejercicio   ?? '',
        estado:      filtros.estado      ?? '',
        impreso:     filtros.impreso     ?? '',
    });

    function handleChange(e) {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    }

    function buscar(e) {
        e.preventDefault();
        router.get(route('historias-clinicas.index'), form, { preserveState: true, replace: true });
    }

    // "Limpiar" vacía los campos y oculta el listado sin lanzar búsqueda; el
    // listado vuelve a aparecer con el siguiente resultado que llegue
    // (Buscar, Hoy, Todas).
    const [listadoOculto, setListadoOculto] = useState(false);
    useEffect(() => setListadoOculto(false), [historias]);

    const filas = listadoOculto ? [] : historias.data;

    function limpiar() {
        setListadoOculto(true);
        setForm({
            fecha_desde: '', fecha_hasta: '', propietario: '', numero_caso: '',
            especie_id: '', ejercicio: '', estado: '', impreso: '',
        });
    }

    function goToPage(url) {
        if (!url) return;
        const page = new URL(url).searchParams.get('page');
        // Se pagina con los filtros ya aplicados, no con lo que haya escrito en
        // el formulario, que puede estar editado o recién vaciado sin buscar.
        router.get(route('historias-clinicas.index'), { ...filtros, page }, { preserveState: true, replace: true });
    }

    function filtrarHoy() {
        // Fecha local (formato sueco = AAAA-MM-DD). toISOString() da la fecha
        // en UTC, que por la tarde-noche en México ya es la de mañana.
        const hoy = new Date().toLocaleDateString('sv');
        const hoyFiltro = {
            fecha_desde: hoy, fecha_hasta: hoy, propietario: '', numero_caso: '',
            especie_id: '', ejercicio: ejercicioActual, estado: '', impreso: 'no',
        };
        setForm(hoyFiltro);
        router.get(route('historias-clinicas.index'), hoyFiltro, { preserveState: true, replace: true });
    }

    // Se mandan los filtros vacíos (no omitidos): sin ningún parámetro el
    // controlador lista solo las historias no concluidas ni canceladas.
    function mostrarTodas() {
        const todasFiltro = {
            fecha_desde: '', fecha_hasta: '', propietario: '', numero_caso: '',
            especie_id: '', ejercicio: '', estado: '', impreso: '',
        };
        setForm(todasFiltro);
        router.get(route('historias-clinicas.index'), todasFiltro, { preserveState: true, replace: true });
    }

    /** Descripciones de los análisis de la historia, sin repetir y en el orden en que se capturaron. */
    const analisisDe = (historia) => [...new Set(
        (historia.muestras ?? []).map((m) => m.servicio?.descripcion).filter(Boolean),
    )];

    /**
     * Un clic en el renglón abre "Consultar". Los botones del renglón hacen lo
     * suyo, y con Ctrl/Cmd se abre en otra pestaña, como un enlace.
     */
    function consultar(e, historia) {
        if (e.target.closest('a, button')) return;

        const url = route('historias-clinicas.show', historia.id);
        if (e.ctrlKey || e.metaKey) {
            window.open(url, '_blank');
        } else {
            router.visit(url);
        }
    }

    function handleCancel(historia) {
        if (confirm('¿Cancelar esta historia clínica?')) {
            router.patch(route('historias-clinicas.cancelar', historia.id));
        }
    }

    // Columnas que eligió el usuario, en su orden, y el orden de los renglones.
    const columnas = preferencias.columnas
        .map((clave) => columnasDisponibles.find((c) => c.clave === clave))
        .filter(Boolean);
    const orden = preferencias.orden;

    /** Clic en el encabezado: ordena por esa columna (o invierte el sentido) y lo recuerda. */
    function ordenarPor(campo) {
        const direccion = orden.campo === campo && orden.direccion === 'asc' ? 'desc' : 'asc';
        router.patch(
            route('historias-clinicas.preferencias-listado'),
            { orden: { campo, direccion } },
            { preserveState: true, preserveScroll: true },
        );
    }

    /** Contenido de cada columna configurable del renglón. */
    const celdas = {
        numero_caso: (h) => <td className="px-6 py-4 text-sm text-gray-500">{h.numero_caso ?? '—'}</td>,
        // Un análisis por renglón: las descripciones son largas y pueden llevar comas.
        analisis: (h) => {
            const analisis = analisisDe(h);
            return (
                <td className="min-w-[14rem] max-w-sm whitespace-normal px-6 py-4 text-sm text-gray-500">
                    {analisis.length ? analisis.map((a) => <div key={a}>{a}</div>) : '—'}
                </td>
            );
        },
        propietario: (h) => (
            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                {[h.propietario?.nombre, h.propietario?.apellidos].filter(Boolean).join(' ')}
            </td>
        ),
        explotacion: (h) => <td className="px-6 py-4 text-sm text-gray-500">{h.explotacion?.nombre ?? '—'}</td>,
        fecha_recepcion: (h) => <td className="px-6 py-4 text-sm text-gray-500">{formatFechaHora(h.fecha_recepcion)}</td>,
        fecha_muestra: (h) => <td className="px-6 py-4 text-sm text-gray-500">{formatFecha(h.fecha_muestra)}</td>,
        estado: (h) => <td className="px-6 py-4 text-sm"><EstadoBadge estado={h.estado} /></td>,
        impreso: (h) => <td className="px-6 py-4 text-sm text-gray-500">{IMPRESOS[h.impreso] ?? '—'}</td>,
        registro: (h) => <td className="px-6 py-4 text-sm text-gray-500">{h.creado_por?.name ?? '—'}</td>,
        ejercicio: (h) => <td className="px-6 py-4 text-sm text-gray-500">{h.ejercicio ?? '—'}</td>,
        especie: (h) => <td className="px-6 py-4 text-sm text-gray-500">{h.especie?.nombre ?? '—'}</td>,
        funcion_zootecnica: (h) => <td className="px-6 py-4 text-sm text-gray-500">{h.funcion_zootecnica?.nombre ?? '—'}</td>,
    };

    const inputClass = 'block w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand';

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">Historias Clínicas</h2>
                    <Link
                        href={route('historias-clinicas.create')}
                        className="rounded-md bg-brand px-4 py-2 text-sm text-white hover:bg-brand-hover"
                    >
                        Nueva historia clínica
                    </Link>
                </div>
            }
        >
            <Head title="Historias Clínicas" />

            <div className="py-12">
                <div className="mx-auto max-w-6xl sm:px-6 lg:px-8">
                    {flash?.error && (
                        <div className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
                            {flash.error}
                        </div>
                    )}
                    {flash?.success && (
                        <div className="mb-4 rounded-md bg-green-50 px-4 py-3 text-sm text-green-700">
                            {flash.success}
                        </div>
                    )}

                    {/* Filtros */}
                    <form onSubmit={buscar} className="mb-4 rounded-lg bg-white p-4 shadow-sm">
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                            <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Fecha desde</label>
                                <input
                                    type="date"
                                    name="fecha_desde"
                                    value={form.fecha_desde}
                                    onChange={handleChange}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Fecha hasta</label>
                                <input
                                    type="date"
                                    name="fecha_hasta"
                                    value={form.fecha_hasta}
                                    onChange={handleChange}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Propietario</label>
                                <input
                                    type="text"
                                    name="propietario"
                                    value={form.propietario}
                                    onChange={handleChange}
                                    placeholder="Nombre o apellidos"
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Núm. caso</label>
                                <input
                                    type="number"
                                    name="numero_caso"
                                    value={form.numero_caso}
                                    onChange={handleChange}
                                    placeholder="Ej. 42"
                                    min="1"
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Especie</label>
                                <select name="especie_id" value={form.especie_id} onChange={handleChange} className={inputClass}>
                                    <option value="">Todas</option>
                                    {especies.map((e) => (
                                        <option key={e.id} value={e.id}>{e.nombre}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Ejercicio</label>
                                <input
                                    type="number"
                                    name="ejercicio"
                                    value={form.ejercicio}
                                    onChange={handleChange}
                                    placeholder={`ej. ${ejercicioActual}`}
                                    min="2000"
                                    max="2100"
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Status</label>
                                <select name="estado" value={form.estado} onChange={handleChange} className={inputClass}>
                                    <option value="">Todos</option>
                                    {Object.entries(ESTADOS).map(([valor, { etiqueta }]) => (
                                        <option key={valor} value={valor}>{etiqueta}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Impreso</label>
                                <select name="impreso" value={form.impreso} onChange={handleChange} className={inputClass}>
                                    <option value="">Todos</option>
                                    {Object.entries(IMPRESOS).map(([valor, etiqueta]) => (
                                        <option key={valor} value={valor}>{etiqueta}</option>
                                    ))}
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
                                onClick={filtrarHoy}
                                className="rounded-md border border-gray-300 px-4 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                            >
                                Hoy
                            </button>
                            <button
                                type="button"
                                onClick={mostrarTodas}
                                className="rounded-md border border-gray-300 px-4 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                            >
                                Todas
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

                    <div className="mb-2 flex items-end justify-between gap-4">
                        <p className="text-sm text-gray-500">
                            {porDefecto && !listadoOculto
                                && 'Mostrando las historias clínicas que no están concluidas ni canceladas. Usa los filtros para buscar otras.'}
                        </p>
                        <ConfigurarColumnas disponibles={columnasDisponibles} visibles={preferencias.columnas} />
                    </div>

                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        {/* Si la pantalla no alcanza, la tabla se desplaza de lado para ver todas las opciones. */}
                        <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 whitespace-nowrap">
                            <thead className="bg-gray-50">
                                <tr>
                                    {columnas.map((columna) => (
                                        <th
                                            key={columna.clave}
                                            className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
                                            aria-sort={orden.campo === columna.clave ? (orden.direccion === 'asc' ? 'ascending' : 'descending') : undefined}
                                        >
                                            {columna.ordenable ? (
                                                <button
                                                    type="button"
                                                    onClick={() => ordenarPor(columna.clave)}
                                                    className={`inline-flex items-center gap-1 uppercase tracking-wider hover:text-gray-800 ${orden.campo === columna.clave ? 'text-gray-900' : ''}`}
                                                    title={`Ordenar por ${columna.etiqueta}`}
                                                >
                                                    {columna.etiqueta}
                                                    <span aria-hidden="true" className={orden.campo === columna.clave ? '' : 'invisible'}>
                                                        {orden.direccion === 'asc' ? '▲' : '▼'}
                                                    </span>
                                                </button>
                                            ) : columna.etiqueta}
                                        </th>
                                    ))}
                                    <th className="px-6 py-3" />
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {filas.length === 0 && (
                                    <tr>
                                        <td colSpan={columnas.length + 1} className="px-6 py-4 text-center text-sm text-gray-500">
                                            {listadoOculto
                                                ? 'Elige los filtros y pulsa "Buscar" para ver historias clínicas.'
                                                : 'No se encontraron historias clínicas con los filtros seleccionados.'}
                                        </td>
                                    </tr>
                                )}
                                {filas.map((historia) => (
                                    <tr
                                        key={historia.id}
                                        onClick={(e) => consultar(e, historia)}
                                        className="cursor-pointer hover:bg-gray-50"
                                    >
                                        {columnas.map((columna) => (
                                            <Fragment key={columna.clave}>{celdas[columna.clave](historia)}</Fragment>
                                        ))}
                                        <td className="px-6 py-4 text-right text-sm">
                                            <div className="flex items-center justify-end gap-4">
                                                {historia.tiene_resultados && (
                                                    <Link
                                                        href={route('historias-clinicas.resultados', historia.id)}
                                                        className="inline-flex items-center text-green-600 hover:text-green-800"
                                                        title="Resultados"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.090 48.090 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5Zm-3 0h.008v.008H15V10.5Z" />
                                                        </svg>
                                                    </Link>
                                                )}
                                                <a
                                                    href={route('historias-clinicas.ticket', historia.id)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center text-gray-500 hover:text-gray-800"
                                                    title="Imprimir ticket"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 0 1 0 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 0 1 0-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375Z" />
                                                    </svg>
                                                </a>
                                                <Link
                                                    href={route('historias-clinicas.show', historia.id)}
                                                    className="inline-flex items-center text-indigo-600 hover:text-indigo-900"
                                                    title="Consultar"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                                    </svg>
                                                </Link>
                                                {historia.estado !== 'cancelada' && (
                                                    <Link
                                                        href={route('historias-clinicas.edit', historia.id)}
                                                        className="inline-flex items-center text-gray-500 hover:text-gray-800"
                                                        title="Editar"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                                                        </svg>
                                                    </Link>
                                                )}
                                                {historia.estado !== 'cancelada' && (
                                                    <button
                                                        onClick={() => handleCancel(historia)}
                                                        className="inline-flex items-center text-red-600 hover:text-red-900"
                                                        title="Cancelar"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                                                        </svg>
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        </div>

                        {!listadoOculto && historias.links.length > 3 && (
                            <div className="flex justify-center gap-1 border-t px-6 py-4">
                                {historias.links.map((link, i) => (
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

            {modalNumeroCaso && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="mx-4 w-full max-w-sm rounded-lg bg-white p-8 shadow-xl text-center">
                        <div className="mb-4 flex justify-center">
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
                                <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">Historia clínica guardada</h3>
                        <p className="mt-3 text-sm text-gray-700">
                            La historia clínica se guardó correctamente. Se asignó con el caso: <span className="font-bold text-brand">{modalNumeroCaso}</span>.
                        </p>
                        <p className="mt-3 text-sm font-medium text-gray-700">¿Desea imprimirla ahora?</p>
                        <div className="mt-3 flex gap-3">
                            <button
                                onClick={cerrarModalTicket}
                                className="flex-1 rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                No
                            </button>
                            <a
                                href={route('historias-clinicas.ticket', historiaId)}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={cerrarModalTicket}
                                className="flex-1 rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover"
                            >
                                Sí
                            </a>
                        </div>
                    </div>
                </div>
            )}

            {modalNotaPago && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="mx-4 w-full max-w-sm rounded-lg bg-white p-8 shadow-xl text-center">
                        <h3 className="text-lg font-semibold text-gray-900">Nota de pago</h3>
                        <p className="mt-3 text-sm font-medium text-gray-700">
                            ¿Desea crear una nota de pago para esta historia clínica?
                        </p>
                        <div className="mt-3 flex gap-3">
                            {/* Sin nota de pago se sigue capturando: se abre el alta de otra historia. */}
                            <Link
                                href={route('historias-clinicas.create')}
                                className="flex-1 rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                No
                            </Link>
                            <Link
                                href={route('notas-pago.create', { preseleccionar_hoy: 1 })}
                                className="flex-1 rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover"
                            >
                                Sí
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
