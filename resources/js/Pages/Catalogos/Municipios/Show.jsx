import DetalleCatalogo, { Dato } from '@/Components/Catalogo/DetalleCatalogo';

export default function Show({ municipio, asociaciones, bloqueos_eliminar }) {
    return (
        <DetalleCatalogo
            titulo={municipio.nombre}
            subtitulo="Municipio"
            modulo="municipios"
            listadoHref={route('municipios.index')}
            editarHref={route('municipios.edit', municipio.id)}
            eliminarHref={route('municipios.destroy', municipio.id)}
            descripcion={`el municipio "${municipio.nombre}"`}
            asociaciones={asociaciones}
            bloqueos={bloqueos_eliminar}
            datos={
                <>
                    <Dato etiqueta="Nombre">{municipio.nombre}</Dato>
                    <Dato etiqueta="Estado">{municipio.estado?.nombre}</Dato>
                </>
            }
        />
    );
}
