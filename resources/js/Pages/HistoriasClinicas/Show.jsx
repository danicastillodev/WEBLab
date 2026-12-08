import EstadoBadge from '@/Components/EstadoBadge';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { EstadoAnalisis } from '../Diagnosticos/_estados';
import { formatFechaHora } from '@/utils/fechas';

// Etiquetas de "impreso"; el valor guardado es el de la columna del mismo nombre.
const IMPRESOS = {
    si: 'Sí',
    no: 'No',
    parcial: 'Parcial',
};

/** "2026-08-25" (o un ISO completo) → "25/08/2026", sin desfase de zona horaria. */
function formatFecha(valor) {
    if (!valor) return '—';
    const [y, m, d] = String(valor).slice(0, 10).split('-');
    return y && m && d ? `${d}/${m}/${y}` : String(valor);
}

function formatDireccion(dir) {
    if (!dir) return '—';
    return `${[dir.calle, dir.numero_exterior].filter(Boolean).join(' ')}${dir.numero_interior ? ` Int. ${dir.numero_interior}` : ''}${dir.colonia ? `, ${dir.colonia}` : ''}, ${[dir.municipio?.nombre, dir.estado?.nombre].filter(Boolean).join(', ')}${dir.codigo_postal ? `, C.P. ${dir.codigo_postal}` : ''}`;
}

function formatEdad(historia) {
    if (!historia.edad_unidad || historia.edad_unidad === 'NR') return 'No registrada';
    if (historia.edad_unidad === 'NA') return 'No aplica';
    return `${historia.edad_valor ?? '—'} ${historia.edad_unidad}`;
}

const ETIQUETAS_RESULTADO = { negativo: 'Negativo', positivo: 'Positivo', sospechoso: 'Sospechoso' };

/** Muestras capturadas y texto del resultado de un diagnóstico guardado o emitido. */
function Diagnostico({ diagnostico }) {
    const filas = diagnostico.muestras ?? [];

    return (
        <div className="mt-4 space-y-3 border-t border-gray-200 pt-3">
            {filas.length > 0 && (
                <div className="overflow-x-auto rounded-md border border-gray-200 bg-white">
                    <table className="min-w-full divide-y divide-gray-200 text-sm">
                        <thead className="bg-gray-50">
                            <tr>
                                {['Cantidad', 'Tipo', 'Resultado'].map((t) => (
                                    <th key={t} className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">{t}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filas.map((f) => (
                                <tr key={f.id}>
                                    <td className="px-3 py-2 text-gray-900">{f.cantidad}</td>
                                    <td className="px-3 py-2 text-gray-900">{f.identificacion}</td>
                                    <td className="px-3 py-2 text-gray-900">{ETIQUETAS_RESULTADO[f.resultado] ?? f.resultado ?? '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {diagnostico.resultado && (
                <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-500">Resultado</p>
                    <div
                        className="mt-1 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
                        // Se limpia en el servidor al guardar (DiagnosticosController).
                        dangerouslySetInnerHTML={{ __html: diagnostico.resultado }}
                    />
                </div>
            )}
            {diagnostico.extras?.observaciones?.texto && (
                <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-500">Observaciones</p>
                    <p className="mt-1 whitespace-pre-line rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900">
                        {diagnostico.extras.observaciones.texto}
                    </p>
                </div>
            )}
            {diagnostico.creado_por && (
                <p className="text-xs text-gray-500">Capturó: {diagnostico.creado_por.name}</p>
            )}
        </div>
    );
}

function Seccion({ titulo, children }) {
    return (
        <div>
            <h3 className="border-b border-gray-200 pb-2 text-base font-semibold text-gray-800">
                {titulo}
            </h3>
            <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                {children}
            </dl>
        </div>
    );
}

function Campo({ etiqueta, children }) {
    return (
        <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-gray-500">{etiqueta}</dt>
            <dd className="mt-0.5 text-sm text-gray-900">{children ?? '—'}</dd>
        </div>
    );
}

export default function Show({ historia }) {
    const propietario = [historia.propietario?.nombre, historia.propietario?.apellidos].filter(Boolean).join(' ');
    const muestras = historia.muestras ?? [];
    // La hoja de resultados se puede generar en cuanto hay algún diagnóstico emitido.
    const tieneResultados = muestras.some((m) => m.diagnostico?.estado === 'emitido');
    const respuestas = historia.respuestas ?? [];

    // Las mismas opciones que el renglón del listado. Editar y cancelar solo
    // se ofrecen con permiso de editar y si la historia no está cancelada.
    const { auth } = usePage().props;
    const puedeEditar = !!auth?.permisos?.['historias-clinicas']?.editar;
    const vigente = historia.estado !== 'cancelada';

    function cancelar() {
        if (confirm('¿Cancelar esta historia clínica?')) {
            router.patch(route('historias-clinicas.cancelar', historia.id));
        }
    }

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="whitespace-nowrap text-xl font-semibold leading-tight text-gray-800">
                        Historia clínica #{historia.numero_caso}
                    </h2>
                    <div className="flex flex-wrap items-center justify-end gap-2">
                        <EstadoBadge estado={historia.estado} />
                        {tieneResultados && (
                            <Link
                                href={route('historias-clinicas.resultados', historia.id)}
                                className="whitespace-nowrap rounded-md border border-green-300 px-3 py-2 text-sm text-green-700 hover:bg-green-50"
                            >
                                Imprimir resultados
                            </Link>
                        )}
                        <a
                            href={route('historias-clinicas.ticket', historia.id)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="whitespace-nowrap rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        >
                            Imprimir ticket
                        </a>
                        {vigente && puedeEditar && (
                            <button
                                type="button"
                                onClick={cancelar}
                                className="whitespace-nowrap rounded-md border border-red-300 px-3 py-2 text-sm text-red-700 hover:bg-red-50"
                            >
                                Cancelar
                            </button>
                        )}
                        {vigente && puedeEditar && (
                            <Link
                                href={route('historias-clinicas.edit', historia.id)}
                                className="whitespace-nowrap rounded-md bg-brand px-3 py-2 text-sm text-white hover:bg-brand-hover"
                            >
                                Editar
                            </Link>
                        )}
                    </div>
                </div>
            }
        >
            <Head title={`Historia clínica #${historia.numero_caso}`} />

            <div className="py-12">
                <div className="mx-auto max-w-4xl space-y-6 sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white p-6 shadow-sm sm:rounded-lg">
                        <Seccion titulo="Datos generales">
                            <Campo etiqueta="Ejercicio">{historia.ejercicio}</Campo>
                            <Campo etiqueta="No. caso">{historia.numero_caso}</Campo>
                            <Campo etiqueta="Fecha de recepción">{formatFechaHora(historia.fecha_recepcion)}</Campo>
                            <Campo etiqueta="Fecha de muestra">{formatFecha(historia.fecha_muestra)}</Campo>
                            <Campo etiqueta="Impreso">{IMPRESOS[historia.impreso] ?? '—'}</Campo>
                            <Campo etiqueta="Registró">{historia.creado_por?.name}</Campo>
                        </Seccion>
                    </div>

                    <div className="overflow-hidden bg-white p-6 shadow-sm sm:rounded-lg">
                        <Seccion titulo="Propietario">
                            <Campo etiqueta="Nombre">{propietario}</Campo>
                            <Campo etiqueta="Teléfono">{historia.propietario?.telefono}</Campo>
                            <Campo etiqueta="CURP">{historia.propietario?.curp}</Campo>
                            <Campo etiqueta="RFC">{historia.propietario?.rfc}</Campo>
                            <div className="sm:col-span-2">
                                <Campo etiqueta="Dirección">{formatDireccion(historia.direccion)}</Campo>
                            </div>
                            {historia.explotacion && (
                                <div className="sm:col-span-2">
                                    <Campo etiqueta="Explotación">
                                        {historia.explotacion.nombre}
                                        {historia.explotacion.municipio?.nombre ? ` — ${historia.explotacion.municipio.nombre}` : ''}
                                    </Campo>
                                </div>
                            )}
                        </Seccion>
                    </div>

                    <div className="overflow-hidden bg-white p-6 shadow-sm sm:rounded-lg">
                        <Seccion titulo="Datos del animal">
                            <Campo etiqueta="Especie">{historia.especie?.nombre}</Campo>
                            <Campo etiqueta="Raza">{historia.raza?.nombre}</Campo>
                            <Campo etiqueta="Función zootécnica">{historia.funcion_zootecnica?.nombre}</Campo>
                            <Campo etiqueta="Sexo">{historia.sexo}</Campo>
                            <Campo etiqueta="Edad">{formatEdad(historia)}</Campo>
                            <Campo etiqueta="Cantidad">{historia.cantidad}</Campo>
                            <Campo etiqueta="Animales en la explotación">{historia.animales_explotacion}</Campo>
                            <Campo etiqueta="Animales muertos">{historia.animales_muertos}</Campo>
                            <Campo etiqueta="Animales enfermos">{historia.animales_enfermos}</Campo>
                            <Campo etiqueta="Médico de muestra">{historia.medico_muestra}</Campo>
                            <div className="sm:col-span-2">
                                <Campo etiqueta="Notas adicionales">{historia.notas_adicionales}</Campo>
                            </div>
                        </Seccion>
                    </div>

                    <div className="overflow-hidden bg-white p-6 shadow-sm sm:rounded-lg">
                        <h3 className="border-b border-gray-200 pb-2 text-base font-semibold text-gray-800">
                            Servicios de análisis
                        </h3>
                        {muestras.length === 0 ? (
                            <p className="mt-3 text-sm text-gray-500">Sin muestras registradas.</p>
                        ) : (
                            <div className="mt-3 space-y-3">
                                {muestras.map((muestra, i) => (
                                    <div key={muestra.id ?? i} className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                                        <div className="mb-3 flex items-center justify-end gap-3">
                                            <EstadoAnalisis estado={muestra.diagnostico?.estado} />
                                            {muestra.puede_abrir_diagnostico && historia.estado !== 'cancelada' && (
                                                <Link
                                                    href={route('diagnosticos.edit', muestra.id)}
                                                    className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
                                                >
                                                    {muestra.diagnostico ? 'Abrir diagnóstico' : 'Capturar diagnóstico'}
                                                </Link>
                                            )}
                                        </div>
                                        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-3">
                                            <Campo etiqueta="Análisis">{muestra.servicio?.descripcion}</Campo>
                                            <Campo etiqueta="Cantidad">{muestra.cantidad}</Campo>
                                            <Campo etiqueta={(muestra.tipos_muestra ?? []).length > 1 ? 'Tipos de muestra' : 'Tipo de muestra'}>{(muestra.tipos_muestra ?? []).map((t) => `${t.pivot?.cantidad ?? ''} ${t.nombre}`.trim()).join(', ') || '—'}</Campo>
                                            <Campo etiqueta="Fecha de realización">{formatFecha(muestra.diagnostico?.fecha_realizacion)}</Campo>
                                            <Campo etiqueta="Fecha de emisión">{formatFechaHora(muestra.diagnostico?.fecha_emision) || '—'}</Campo>
                                            {muestra.notas && (
                                                <div className="sm:col-span-3">
                                                    <Campo etiqueta="Notas">{muestra.notas}</Campo>
                                                </div>
                                            )}
                                        </dl>
                                        {['en_proceso', 'emitido'].includes(muestra.diagnostico?.estado) && (
                                            <Diagnostico diagnostico={muestra.diagnostico} />
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {respuestas.length > 0 && (
                        <div className="overflow-hidden bg-white p-6 shadow-sm sm:rounded-lg">
                            <h3 className="border-b border-gray-200 pb-2 text-base font-semibold text-gray-800">
                                Cuestionario
                            </h3>
                            <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                                {respuestas.map((respuesta) => (
                                    <Campo key={respuesta.id} etiqueta={respuesta.pregunta?.texto}>
                                        {respuesta.respuesta}
                                    </Campo>
                                ))}
                            </dl>
                        </div>
                    )}

                    <Link
                        href={route('historias-clinicas.index')}
                        className="inline-block text-sm text-gray-600 hover:text-gray-900"
                    >
                        ← Volver a historias clínicas
                    </Link>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
