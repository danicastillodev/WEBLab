import DetalleCatalogo, { Dato, SeccionLista } from '@/Components/Catalogo/DetalleCatalogo';
import EstadoActivo from '@/Components/Catalogo/EstadoActivo';

export default function Show({ norma, asociaciones, bloqueos_eliminar }) {
    return (
        <DetalleCatalogo
            titulo={norma.nombre}
            subtitulo="Norma"
            modulo="normas"
            listadoHref={route('normas.index')}
            editarHref={route('normas.edit', norma.id)}
            eliminarHref={route('normas.destroy', norma.id)}
            descripcion={`la norma "${norma.nombre}"`}
            asociaciones={asociaciones}
            bloqueos={bloqueos_eliminar}
            datos={
                <>
                    <Dato etiqueta="Nombre">{norma.nombre}</Dato>
                    <Dato etiqueta="Status"><EstadoActivo activo={norma.activo} femenino /></Dato>
                    <Dato etiqueta="Descripción (leyenda del reporte)" ancho>
                        {norma.descripcion && <span dangerouslySetInnerHTML={{ __html: norma.descripcion }} />}
                    </Dato>
                </>
            }
        >
            <SeccionLista
                titulo="Análisis con esta norma"
                elementos={norma.servicios}
                render={(s) => <><span className="font-mono font-medium">{s.clave}</span> <span className="text-gray-500">— {s.descripcion}</span></>}
                vacio="Ningún análisis tiene asignada esta norma."
            />
        </DetalleCatalogo>
    );
}
