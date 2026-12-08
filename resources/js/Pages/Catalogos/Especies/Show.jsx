import DetalleCatalogo, { Dato, SeccionLista } from '@/Components/Catalogo/DetalleCatalogo';

export default function Show({ especie, asociaciones, bloqueos_eliminar }) {
    return (
        <DetalleCatalogo
            titulo={especie.nombre}
            subtitulo="Especie"
            modulo="especies"
            listadoHref={route('especies.index')}
            editarHref={route('especies.edit', especie.id)}
            eliminarHref={route('especies.destroy', especie.id)}
            descripcion={`la especie "${especie.nombre}"`}
            asociaciones={asociaciones}
            bloqueos={bloqueos_eliminar}
            datos={<Dato etiqueta="Nombre">{especie.nombre}</Dato>}
        >
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <SeccionLista titulo="Razas" elementos={especie.razas} vacio="Sin razas registradas." />
                <SeccionLista titulo="Funciones zootécnicas" elementos={especie.funciones_zootecnicas} vacio="Sin funciones zootécnicas." />
            </div>
        </DetalleCatalogo>
    );
}
