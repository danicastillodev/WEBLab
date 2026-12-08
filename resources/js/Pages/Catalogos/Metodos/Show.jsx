import DetalleCatalogo, { Dato, SeccionLista } from '@/Components/Catalogo/DetalleCatalogo';

export default function Show({ metodo, asociaciones, bloqueos_eliminar }) {
    return (
        <DetalleCatalogo
            titulo={metodo.nombre}
            subtitulo="Método"
            modulo="metodos"
            listadoHref={route('metodos.index')}
            editarHref={route('metodos.edit', metodo.id)}
            eliminarHref={route('metodos.destroy', metodo.id)}
            descripcion={`el método "${metodo.nombre}"`}
            asociaciones={asociaciones}
            bloqueos={bloqueos_eliminar}
            datos={<Dato etiqueta="Nombre">{metodo.nombre}</Dato>}
        >
            <SeccionLista
                titulo="Análisis que lo usan"
                elementos={metodo.servicios}
                render={(s) => <><span className="font-mono font-medium">{s.clave}</span> <span className="text-gray-500">— {s.descripcion}</span></>}
                vacio="Ningún análisis usa este método."
            />
        </DetalleCatalogo>
    );
}
