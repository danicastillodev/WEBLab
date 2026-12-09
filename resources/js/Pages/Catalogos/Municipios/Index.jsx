import AccionesFila from '@/Components/Catalogo/AccionesFila';
import BotonImprimirLista from '@/Components/Catalogo/BotonImprimirLista';
import { filaVer, usePermisos } from '@/Components/Catalogo/catalogo';
import MensajesFlash from '@/Components/Catalogo/MensajesFlash';
import BuscadorCatalogo from '@/Components/BuscadorCatalogo';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Index({ municipios, filtros = {} }) {
    const permisos = usePermisos('municipios');

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">Municipios</h2>
                    <div className="flex items-center gap-2">
                        <BotonImprimirLista modulo="municipios" />
                        <Link
                            href={route('municipios.create')}
                            className="rounded-md bg-brand px-4 py-2 text-sm text-white hover:bg-brand-hover"
                        >
                            Nuevo municipio
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Municipios" />

            <div className="py-12">
                <div className="mx-auto max-w-4xl sm:px-6 lg:px-8">
                    <MensajesFlash />

                    <BuscadorCatalogo
                        ruta="municipios.index"
                        valorInicial={filtros.buscar}
                        placeholder="Municipio o estado"
                    />

                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Municipio</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Estado</th>
                                    <th className="px-6 py-3" />
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {municipios.data.length === 0 && (
                                    <tr>
                                        <td colSpan={3} className="px-6 py-4 text-center text-sm text-gray-500">
                                            {filtros.buscar ? 'Ningún municipio coincide con la búsqueda.' : 'Aún no hay municipios.'}
                                        </td>
                                    </tr>
                                )}
                                {municipios.data.map((municipio) => (
                                    <tr key={municipio.id} {...filaVer(route('municipios.show', municipio.id))}>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{municipio.nombre}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{municipio.estado?.nombre}</td>
                                        <td className="px-6 py-3 text-right text-sm">
                                            <AccionesFila
                                                verHref={route('municipios.show', municipio.id)}
                                                editarHref={route('municipios.edit', municipio.id)}
                                                eliminarHref={route('municipios.destroy', municipio.id)}
                                                descripcion={`el municipio "${municipio.nombre}"`}
                                                bloqueos={municipio.bloqueos_eliminar}
                                                permisos={permisos}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {municipios.links.length > 3 && (
                            <div className="flex justify-center gap-1 border-t px-6 py-4">
                                {municipios.links.map((link, i) => (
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
