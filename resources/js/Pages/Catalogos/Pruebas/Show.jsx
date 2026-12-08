import DetalleCatalogo, { Dato, SeccionLista } from '@/Components/Catalogo/DetalleCatalogo';

export default function Show({ prueba, asociaciones, bloqueos_eliminar }) {
    return (
        <DetalleCatalogo
            titulo={prueba.nombre}
            subtitulo="Prueba"
            modulo="pruebas"
            listadoHref={route('pruebas.index')}
            editarHref={route('pruebas.edit', prueba.id)}
            eliminarHref={route('pruebas.destroy', prueba.id)}
            descripcion={`la prueba "${prueba.nombre}"`}
            asociaciones={asociaciones}
            bloqueos={bloqueos_eliminar}
            datos={
                <>
                    <Dato etiqueta="Nombre" ancho>{prueba.nombre}</Dato>
                    <Dato etiqueta="Especie">{prueba.especie?.nombre}</Dato>
                    <Dato etiqueta="Producto">{prueba.producto?.nombre}</Dato>
                </>
            }
        >
            <SeccionLista titulo="Tipos de muestra" elementos={prueba.tipos_muestra} vacio="Sin tipos de muestra propios." />
        </DetalleCatalogo>
    );
}
