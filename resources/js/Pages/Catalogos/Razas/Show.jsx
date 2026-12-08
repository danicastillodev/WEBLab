import DetalleCatalogo, { Dato } from '@/Components/Catalogo/DetalleCatalogo';

export default function Show({ raza, asociaciones, bloqueos_eliminar }) {
    return (
        <DetalleCatalogo
            titulo={raza.nombre}
            subtitulo="Raza"
            modulo="razas"
            listadoHref={route('razas.index')}
            editarHref={route('razas.edit', raza.id)}
            eliminarHref={route('razas.destroy', raza.id)}
            descripcion={`la raza "${raza.nombre}"`}
            asociaciones={asociaciones}
            bloqueos={bloqueos_eliminar}
            datos={
                <>
                    <Dato etiqueta="Nombre">{raza.nombre}</Dato>
                    <Dato etiqueta="Especie">{raza.especie?.nombre}</Dato>
                </>
            }
        />
    );
}
