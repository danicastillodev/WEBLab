import AccionesFila from '@/Components/Catalogo/AccionesFila';
import BotonImprimirLista from '@/Components/Catalogo/BotonImprimirLista';
import { filaVer, usePermisos } from '@/Components/Catalogo/catalogo';
import MensajesFlash from '@/Components/Catalogo/MensajesFlash';
import BuscadorCatalogo from '@/Components/BuscadorCatalogo';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Index({ razas, filtros = {} }) {
    const permisos = usePermisos('razas');

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">Razas</h2>
                    <div className="flex items-center gap-2">
                        <BotonImprimirLista modulo="razas" />
                        <Link
                            href={route('razas.create')}
                            className="rounded-md bg-brand px-4 py-2 text-sm text-white hover:bg-brand-hover"
                        >
                            Nueva raza
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Razas" />

            <div className="py-12">
                <div className="mx-auto max-w-2xl sm:px-6 lg:px-8">
                    <MensajesFlash />

                    <BuscadorCatalogo
                        ruta="razas.index"
                        valorInicial={filtros.buscar}
                        placeholder="Raza o especie"
                    />

                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Nombre</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Especie</th>
                                    <th className="px-6 py-3" />
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {razas.data.length === 0 && (
                                    <tr>
                                        <td colSpan={3} className="px-6 py-4 text-center text-sm text-gray-500">
                                            {filtros.buscar ? 'Ninguna raza coincide con la búsqueda.' : 'Aún no hay razas registradas.'}
                                        </td>
                                    </tr>
                                )}
                                {razas.data.map((raza) => (
                                    <tr key={raza.id} {...filaVer(route('razas.show', raza.id))}>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{raza.nombre}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{raza.especie?.nombre ?? '—'}</td>
                                        <td className="px-6 py-3 text-right text-sm">
                                            <AccionesFila
                                                verHref={route('razas.show', raza.id)}
                                                editarHref={route('razas.edit', raza.id)}
                                                eliminarHref={route('razas.destroy', raza.id)}
                                                descripcion={`la raza "${raza.nombre}"`}
                                                bloqueos={raza.bloqueos_eliminar}
                                                permisos={permisos}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {razas.links.length > 3 && (
                            <div className="flex justify-center gap-1 border-t px-6 py-4">
                                {razas.links.map((link, i) => (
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
