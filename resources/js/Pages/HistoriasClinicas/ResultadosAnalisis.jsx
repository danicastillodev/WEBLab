import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useEffect } from 'react';
import { EstadoAnalisis } from '../Diagnosticos/_estados';
import { formatFechaHora } from '@/utils/fechas';

/**
 * Análisis de una historia clínica para imprimir su hoja de resultados uno
 * por uno. La vista previa se abre en otra pestaña; ahí, el botón Imprimir
 * suma una impresión al análisis.
 */
export default function ResultadosAnalisis({ historia, analisis }) {
    const propietario = [historia.propietario?.nombre, historia.propietario?.apellidos].filter(Boolean).join(' ');

    // Al volver de la pestaña de la hoja, se refresca el número de impresión.
    useEffect(() => {
        const refrescar = () => router.reload({ only: ['analisis'] });
        window.addEventListener('focus', refrescar);

        return () => window.removeEventListener('focus', refrescar);
    }, []);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Imprimir resultados — Historia clínica #{historia.numero_caso}
                    </h2>
                    <Link
                        href={route('historias-clinicas.show', historia.id)}
                        className="text-sm text-indigo-600 hover:text-indigo-900"
                    >
                        ← Volver a la historia clínica
                    </Link>
                </div>
            }
        >
            <Head title={`Imprimir resultados caso ${historia.numero_caso}`} />

            <div className="py-6">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        {propietario && (
                            <p className="border-b border-gray-200 px-6 py-3 text-sm text-gray-600">
                                Propietario: <span className="font-medium text-gray-900">{propietario}</span>
                            </p>
                        )}

                        {analisis.length === 0 ? (
                            <p className="px-6 py-8 text-center text-sm text-gray-500">La historia clínica no tiene análisis.</p>
                        ) : (
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Clave</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Análisis</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Estado</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Fecha de emisión</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Num. impresión</th>
                                        <th className="px-6 py-3" />
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {analisis.map((a) => (
                                        <tr key={a.id}>
                                            <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">{a.clave ?? '—'}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{a.descripcion ?? '—'}</td>
                                            <td className="whitespace-nowrap px-6 py-4 text-sm"><EstadoAnalisis estado={a.estado} /></td>
                                            <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{formatFechaHora(a.fecha_emision) || '—'}</td>
                                            <td className="whitespace-nowrap px-6 py-4 text-right text-sm tabular-nums text-gray-700">{a.impresiones}</td>
                                            <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                                                {a.estado === 'emitido' ? (
                                                    <a
                                                        href={route('historias-clinicas.vista-previa-resultado', [historia.id, a.id])}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="rounded-md bg-brand px-3 py-1.5 text-sm text-white hover:bg-brand-hover"
                                                    >
                                                        Vista previa
                                                    </a>
                                                ) : (
                                                    <span className="text-xs text-gray-400">Sin resultado emitido</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
