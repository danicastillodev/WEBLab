import DetalleCatalogo, { Dato, SeccionLista } from '@/Components/Catalogo/DetalleCatalogo';

export default function Show({ tipoMuestra, asociaciones, bloqueos_eliminar }) {
    return (
        <DetalleCatalogo
            titulo={tipoMuestra.nombre}
            subtitulo="Tipo de muestra"
            modulo="tipos-muestra"
            listadoHref={route('tipos-muestra.index')}
            editarHref={route('tipos-muestra.edit', tipoMuestra.id)}
            eliminarHref={route('tipos-muestra.destroy', tipoMuestra.id)}
            descripcion={`el tipo de muestra "${tipoMuestra.nombre}"`}
            asociaciones={asociaciones}
            bloqueos={bloqueos_eliminar}
            datos={<Dato etiqueta="Nombre">{tipoMuestra.nombre}</Dato>}
        >
            <SeccionLista
                titulo="Análisis que lo aceptan"
                elementos={tipoMuestra.servicios}
                render={(s) => <><span className="font-mono font-medium">{s.clave}</span> <span className="text-gray-500">— {s.descripcion}</span></>}
                vacio="Ningún análisis tiene asignado este tipo de muestra."
            />
        </DetalleCatalogo>
    );
}
