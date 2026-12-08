import DetalleCatalogo, { Dato, SeccionLista } from '@/Components/Catalogo/DetalleCatalogo';
import { usePermisos } from '@/Components/Catalogo/catalogo';
import EstadoActivo from '@/Components/Catalogo/EstadoActivo';
import { router } from '@inertiajs/react';

const siNo = (valor) => (valor ? 'Sí' : 'No');

export default function Show({ servicio, asociaciones, bloqueos_eliminar }) {
    const permisos = usePermisos('servicios');

    function toggleActivo() {
        const accion = servicio.activo ? 'Desactivar' : 'Activar';
        const aviso = servicio.activo ? '\nTambién se desactivarán sus productos asociados.' : '';
        if (confirm(`¿${accion} el análisis "${servicio.clave}"?${aviso}`)) {
            router.patch(route('servicios.update-activo', servicio.id), {}, { preserveScroll: true });
        }
    }

    return (
        <DetalleCatalogo
            titulo={`${servicio.clave} — ${servicio.descripcion}`}
            subtitulo={`Análisis núm. ${servicio.numero ?? '—'}`}
            modulo="servicios"
            listadoHref={route('servicios.index')}
            editarHref={route('servicios.edit', servicio.id)}
            eliminarHref={route('servicios.destroy', servicio.id)}
            descripcion={`el análisis "${servicio.clave}"`}
            asociaciones={asociaciones}
            bloqueos={bloqueos_eliminar}
            acciones={
                permisos.editar && (
                    <button
                        type="button"
                        onClick={toggleActivo}
                        className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                        {servicio.activo ? 'Desactivar' : 'Activar'}
                    </button>
                )
            }
            datos={
                <>
                    <Dato etiqueta="Clave"><span className="font-mono">{servicio.clave}</span></Dato>
                    <Dato etiqueta="Siglas">{servicio.siglas}</Dato>
                    <Dato etiqueta="Descripción" ancho>{servicio.descripcion}</Dato>
                    <Dato etiqueta="Nombre del análisis" ancho>{servicio.nombre_analisis}</Dato>
                    <Dato etiqueta="Método">{servicio.metodo?.nombre}</Dato>
                    <Dato etiqueta="Categoría">{servicio.categoria?.nombre}</Dato>
                    <Dato etiqueta="Área">{servicio.area?.nombre}</Dato>
                    <Dato etiqueta="Analista">{servicio.analista?.nombre}</Dato>
                    <Dato etiqueta="Referencias" ancho>{servicio.referencias}</Dato>
                    <Dato etiqueta="Compuesto por análisis internos">{siNo(servicio.compuesto)}</Dato>
                    <Dato etiqueta="Independiente">{siNo(servicio.independiente)}</Dato>
                    <Dato etiqueta="Status"><EstadoActivo activo={servicio.activo} /></Dato>
                </>
            }
        >
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <SeccionLista titulo="Normas" elementos={servicio.normas} vacio="Sin normas." />
                <SeccionLista titulo="Tipos de muestra" elementos={servicio.tipos_muestra} vacio="Sin tipos de muestra." />
                <SeccionLista
                    titulo="Productos"
                    elementos={servicio.productos}
                    render={(p) => (
                        <>
                            {p.nombre}
                            {!p.activo && <span className="ml-2 rounded bg-gray-100 px-1.5 text-xs text-gray-500">inactivo</span>}
                        </>
                    )}
                    vacio="Sin productos."
                />
            </div>
        </DetalleCatalogo>
    );
}
