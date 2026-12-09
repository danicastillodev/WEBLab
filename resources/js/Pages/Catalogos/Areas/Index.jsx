import AccionesFila from '@/Components/Catalogo/AccionesFila';
import BotonImprimirLista from '@/Components/Catalogo/BotonImprimirLista';
import { filaVer, usePermisos } from '@/Components/Catalogo/catalogo';
import MensajesFlash from '@/Components/Catalogo/MensajesFlash';
import BuscadorCatalogo from '@/Components/BuscadorCatalogo';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ areas }) {
    const permisos = usePermisos('areas');
    const [busqueda, setBusqueda] = useState('');

    // Todas las áreas llegan de una vez; se filtran por nombre o por el
    // nombre de alguno de sus usuarios.
    const normalizar = (t) => (t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const palabras = normalizar(busqueda).split(/\s+/).filter(Boolean);
    const areasFiltradas = areas.filter((area) => {
        const texto = normalizar([area.nombre, ...area.users.map((u) => u.name)].join(' '));
        return palabras.every((p) => texto.includes(p));
    });

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">Áreas</h2>
                    <div className="flex items-center gap-2">
                        <BotonImprimirLista modulo="areas" filtros={{ buscar: busqueda.trim() }} />
                        <Link
                            href={route('areas.create')}
                            className="rounded-md bg-brand px-4 py-2 text-sm text-white hover:bg-brand-hover"
                        >
                            Nueva área
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Áreas" />

            <div className="py-12">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <MensajesFlash />

                    <BuscadorCatalogo onBuscar={setBusqueda} placeholder="Nombre del área o de un usuario" />

                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Nombre</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Usuarios</th>
                                    <th className="px-6 py-3" />
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {areasFiltradas.length === 0 && (
                                    <tr>
                                        <td colSpan={3} className="px-6 py-4 text-center text-sm text-gray-500">
                                            {busqueda.trim() ? 'Ninguna área coincide con la búsqueda.' : 'Aún no hay áreas.'}
                                        </td>
                                    </tr>
                                )}
                                {areasFiltradas.map((area) => (
                                    <tr key={area.id} {...filaVer(route('areas.show', area.id))}>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{area.nombre}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {area.users_count} {area.users_count === 1 ? 'usuario' : 'usuarios'}
                                        </td>
                                        <td className="px-6 py-3 text-right text-sm">
                                            <AccionesFila
                                                verHref={route('areas.show', area.id)}
                                                editarHref={route('areas.edit', area.id)}
                                                eliminarHref={route('areas.destroy', area.id)}
                                                descripcion={`el área "${area.nombre}"`}
                                                bloqueos={area.bloqueos_eliminar}
                                                permisos={permisos}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
