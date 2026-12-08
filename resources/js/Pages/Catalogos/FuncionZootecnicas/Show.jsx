import DetalleCatalogo, { Dato, SeccionLista } from '@/Components/Catalogo/DetalleCatalogo';

export default function Show({ funcion, asociaciones, bloqueos_eliminar }) {
    return (
        <DetalleCatalogo
            titulo={funcion.nombre}
            subtitulo="Función zootécnica"
            modulo="funcion-zootecnicas"
            listadoHref={route('funcion-zootecnicas.index')}
            editarHref={route('funcion-zootecnicas.edit', funcion.id)}
            eliminarHref={route('funcion-zootecnicas.destroy', funcion.id)}
            descripcion={`la función "${funcion.nombre}"`}
            asociaciones={asociaciones}
            bloqueos={bloqueos_eliminar}
            datos={<Dato etiqueta="Nombre">{funcion.nombre}</Dato>}
        >
            <SeccionLista titulo="Especies" elementos={funcion.especies} vacio="No está ligada a ninguna especie." />
        </DetalleCatalogo>
    );
}
