import DetalleCatalogo, { Dato } from '@/Components/Catalogo/DetalleCatalogo';
import EstadoActivo from '@/Components/Catalogo/EstadoActivo';
import { etiquetaUnidad } from './unidadesPrecio';

export default function Show({ producto, asociaciones, bloqueos_eliminar }) {
    return (
        <DetalleCatalogo
            titulo={producto.nombre}
            subtitulo="Producto"
            modulo="productos"
            listadoHref={route('productos.index')}
            editarHref={route('productos.edit', producto.id)}
            eliminarHref={route('productos.destroy', producto.id)}
            descripcion={`el producto "${producto.nombre}"`}
            asociaciones={asociaciones}
            bloqueos={bloqueos_eliminar}
            datos={
                <>
                    <Dato etiqueta="Nombre" ancho>{producto.nombre}</Dato>
                    <Dato etiqueta="Análisis">
                        {producto.servicio && `${producto.servicio.clave} — ${producto.servicio.descripcion}`}
                    </Dato>
                    <Dato etiqueta="Precio">
                        ${Number(producto.precio_unitario).toFixed(2)} {etiquetaUnidad(producto.unidad_precio)}
                    </Dato>
                    <Dato etiqueta="Status"><EstadoActivo activo={producto.activo} /></Dato>
                </>
            }
        />
    );
}
