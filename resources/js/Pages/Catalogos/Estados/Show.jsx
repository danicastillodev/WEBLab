import DetalleCatalogo, { Dato } from '@/Components/Catalogo/DetalleCatalogo';

export default function Show({ estado, asociaciones, bloqueos_eliminar }) {
    return (
        <DetalleCatalogo
            titulo={estado.nombre}
            subtitulo="Estado"
            modulo="estados"
            listadoHref={route('estados.index')}
            editarHref={route('estados.edit', estado.id)}
            eliminarHref={route('estados.destroy', estado.id)}
            descripcion={`el estado "${estado.nombre}"`}
            asociaciones={asociaciones}
            bloqueos={bloqueos_eliminar}
            datos={
                <>
                    <Dato etiqueta="Nombre">{estado.nombre}</Dato>
                    <Dato etiqueta="Clave">{estado.clave}</Dato>
                </>
            }
        />
    );
}
