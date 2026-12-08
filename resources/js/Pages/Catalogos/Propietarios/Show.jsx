import DetalleCatalogo, { Dato, SeccionLista } from '@/Components/Catalogo/DetalleCatalogo';

const ubicacion = (r) =>
    [
        [r.calle, r.numero_exterior].filter(Boolean).join(' '),
        r.numero_interior && `int. ${r.numero_interior}`,
        r.colonia,
        r.codigo_postal && `C.P. ${r.codigo_postal}`,
        r.municipio?.nombre,
        r.estado?.nombre,
    ]
        .filter(Boolean)
        .join(', ');

const granja = (r) => ['caseta', 'lote', 'parvada'].filter((c) => r[c]).map((c) => `${c} ${r[c]}`).join(' · ');

export default function Show({ propietario, asociaciones, bloqueos_eliminar }) {
    const nombre = [propietario.nombre, propietario.apellidos].filter(Boolean).join(' ');

    return (
        <DetalleCatalogo
            titulo={nombre}
            subtitulo="Propietario"
            modulo="propietarios"
            listadoHref={route('propietarios.index')}
            editarHref={route('propietarios.edit', propietario.id)}
            eliminarHref={route('propietarios.destroy', propietario.id)}
            descripcion={`a "${nombre}"`}
            asociaciones={asociaciones}
            bloqueos={bloqueos_eliminar}
            datos={
                <>
                    <Dato etiqueta="Nombre">{propietario.nombre}</Dato>
                    <Dato etiqueta="Apellidos">{propietario.apellidos}</Dato>
                    <Dato etiqueta="CURP"><span className="font-mono">{propietario.curp}</span></Dato>
                    <Dato etiqueta="RFC"><span className="font-mono">{propietario.rfc}</span></Dato>
                    <Dato etiqueta="Teléfono">{propietario.telefono}</Dato>
                </>
            }
        >
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <SeccionLista
                    titulo="Direcciones"
                    elementos={propietario.direcciones}
                    render={(d) => (
                        <>
                            {ubicacion(d)}
                            {granja(d) && <span className="block text-xs text-gray-500">{granja(d)}</span>}
                        </>
                    )}
                    vacio="Sin direcciones."
                />
                <SeccionLista
                    titulo="Explotaciones"
                    elementos={propietario.explotaciones}
                    render={(e) => (
                        <>
                            <span className="font-medium">{e.nombre}</span>
                            {e.direccion && <span className="block text-xs text-gray-500">{e.direccion}</span>}
                        </>
                    )}
                    vacio="Sin explotaciones."
                />
            </div>
        </DetalleCatalogo>
    );
}
