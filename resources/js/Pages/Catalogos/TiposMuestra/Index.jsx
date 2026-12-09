import AccionesFila from '@/Components/Catalogo/AccionesFila';
import BotonImprimirLista from '@/Components/Catalogo/BotonImprimirLista';
import { filaVer, usePermisos } from '@/Components/Catalogo/catalogo';
import MensajesFlash from '@/Components/Catalogo/MensajesFlash';
import BuscadorCatalogo from '@/Components/BuscadorCatalogo';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Index({ tiposMuestra, filtros = {} }) {
    const permisos = usePermisos('tipos-muestra');

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">Tipos de Muestra</h2>
                    <div className="flex items-center gap-2">
                        <BotonImprimirLista modulo="tipos-muestra" />
                        <Link
                            href={route('tipos-muestra.create')}
                            className="rounded-md bg-brand px-4 py-2 text-sm text-white hover:bg-brand-hover"
                        >
                            Nuevo tipo de muestra
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Tipos de Muestra" />

            <div className="py-12">
                <div className="mx-auto max-w-2xl sm:px-6 lg:px-8">
                    <MensajesFlash />

                    <BuscadorCatalogo
                        ruta="tipos-muestra.index"
                        valorInicial={filtros.buscar}
                        placeholder="Nombre del tipo de muestra"
                    />

                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Nombre</th>
                                    <th className="px-6 py-3" />
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {tiposMuestra.data.length === 0 && (
                                    <tr>
                                        <td colSpan={2} className="px-6 py-4 text-center text-sm text-gray-500">
                                            {filtros.buscar ? 'Ningún tipo de muestra coincide con la búsqueda.' : 'Aún no hay tipos de muestra registrados.'}
                                        </td>
                                    </tr>
                                )}
                                {tiposMuestra.data.map((tipo) => (
                                    <tr key={tipo.id} {...filaVer(route('tipos-muestra.show', tipo.id))}>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{tipo.nombre}</td>
                                        <td className="px-6 py-3 text-right text-sm">
                                            <AccionesFila
                                                verHref={route('tipos-muestra.show', tipo.id)}
                                                editarHref={route('tipos-muestra.edit', tipo.id)}
                                                eliminarHref={route('tipos-muestra.destroy', tipo.id)}
                                                descripcion={`el tipo de muestra "${tipo.nombre}"`}
                                                bloqueos={tipo.bloqueos_eliminar}
                                                permisos={permisos}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {tiposMuestra.links.length > 3 && (
                            <div className="flex justify-center gap-1 border-t px-6 py-4">
                                {tiposMuestra.links.map((link, i) => (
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
