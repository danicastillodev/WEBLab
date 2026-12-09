import DetalleCatalogo, { Dato, SeccionLista } from '@/Components/Catalogo/DetalleCatalogo';
import { usePermisos } from '@/Components/Catalogo/catalogo';
import { router } from '@inertiajs/react';
import { useState } from 'react';

export default function Show({ area, perfil, servicios, usuarios, asociaciones, bloqueos_eliminar }) {
    const permisos = usePermisos('areas');
    const [usuarioAAgregar, setUsuarioAAgregar] = useState('');
    const miembros = area.users ?? [];

    // Sólo se ofrecen los usuarios que aún no pertenecen al área.
    const disponibles = usuarios.filter((u) => !miembros.some((m) => m.id === u.id));

    function agregarUsuario(e) {
        e.preventDefault();
        if (!usuarioAAgregar) return;
        router.post(
            route('areas.usuarios.store', area.id),
            { user_id: Number(usuarioAAgregar) },
            { preserveScroll: true, onSuccess: () => setUsuarioAAgregar('') },
        );
    }

    function quitarUsuario(usuario) {
        router.delete(route('areas.usuarios.destroy', [area.id, usuario.id]), { preserveScroll: true });
    }

    return (
        <DetalleCatalogo
            titulo={area.nombre}
            subtitulo="Área"
            modulo="areas"
            listadoHref={route('areas.index')}
            editarHref={route('areas.edit', area.id)}
            eliminarHref={route('areas.destroy', area.id)}
            descripcion={`el área "${area.nombre}"`}
            asociaciones={asociaciones}
            bloqueos={bloqueos_eliminar}
            datos={
                <>
                    <Dato etiqueta="Nombre">{area.nombre}</Dato>
                    <Dato etiqueta="Perfil de captura de diagnóstico">{perfil}</Dato>
                    <Dato etiqueta="Analista responsable">
                        {[area.analista_responsable?.titulo, area.analista_responsable?.name].filter(Boolean).join(' ') || 'Sin asignar'}
                    </Dato>
                </>
            }
        >
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                    <h3 className="border-b border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700">
                        Usuarios <span className="font-normal text-gray-400">({miembros.length})</span>
                    </h3>
                    {miembros.length === 0 ? (
                        <p className="px-6 py-4 text-sm text-gray-500">Esta área no tiene usuarios asignados.</p>
                    ) : (
                        <ul className="max-h-80 divide-y divide-gray-100 overflow-y-auto">
                            {miembros.map((usuario) => (
                                <li key={usuario.id} className="flex items-center justify-between px-6 py-2 text-sm text-gray-800">
                                    {usuario.name}
                                    {permisos.editar && (
                                        <button onClick={() => quitarUsuario(usuario)} className="text-xs text-red-600 hover:text-red-900">
                                            Quitar
                                        </button>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                    {permisos.editar && (
                        <form onSubmit={agregarUsuario} className="flex items-center gap-2 border-t border-gray-200 px-6 py-4">
                            <select
                                value={usuarioAAgregar}
                                onChange={(e) => setUsuarioAAgregar(e.target.value)}
                                className="block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="">— Selecciona un usuario —</option>
                                {disponibles.map((usuario) => (
                                    <option key={usuario.id} value={usuario.id}>{usuario.name}</option>
                                ))}
                            </select>
                            <button
                                type="submit"
                                disabled={!usuarioAAgregar}
                                className="rounded-md bg-brand px-4 py-2 text-sm text-white hover:bg-brand-hover disabled:opacity-50"
                            >
                                Agregar
                            </button>
                        </form>
                    )}
                </div>

                <SeccionLista
                    titulo="Análisis del área"
                    elementos={servicios}
                    render={(s) => (
                        <>
                            <span className="font-mono font-medium">{s.clave}</span> <span className="text-gray-500">— {s.descripcion}</span>
                        </>
                    )}
                    vacio="Ningún análisis pertenece a esta área."
                />
            </div>
        </DetalleCatalogo>
    );
}
