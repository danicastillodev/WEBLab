import DetalleCatalogo, { Dato } from '@/Components/Catalogo/DetalleCatalogo';
import { formatDomicilio } from './Partials/ClienteForm';

export default function Show({ cliente, asociaciones, bloqueos_eliminar }) {
    return (
        <DetalleCatalogo
            titulo={cliente.nombre}
            subtitulo="Cliente"
            modulo="clientes"
            listadoHref={route('clientes.index')}
            editarHref={route('clientes.edit', cliente.id)}
            eliminarHref={route('clientes.destroy', cliente.id)}
            descripcion={`al cliente "${cliente.nombre}"`}
            asociaciones={asociaciones}
            bloqueos={bloqueos_eliminar}
            datos={
                <>
                    <Dato etiqueta="Nombre" ancho>{cliente.nombre}</Dato>
                    <Dato etiqueta="RFC"><span className="font-mono">{cliente.rfc}</span></Dato>
                    <Dato etiqueta="Teléfono">{cliente.telefono}</Dato>
                    <Dato etiqueta="Domicilio" ancho>{formatDomicilio(cliente)}</Dato>
                    <Dato etiqueta="Municipio">{cliente.municipio?.nombre}</Dato>
                    <Dato etiqueta="Estado">{cliente.estado?.nombre}</Dato>
                </>
            }
        />
    );
}
