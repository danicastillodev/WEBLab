import { formatTitulo, mediaGeometrica } from './_titulos';
import TablaFilas, { TituloBloque } from './_TablaFilas';

/** Títulos de inhibición de la hemoaglutinación por muestra, con su media geométrica. */
export default function TitulosHi({ props, valor, onChange, errores, editable, celda }) {
    const filas = valor.filas ?? [];
    const media = mediaGeometrica(filas);
    const columnas = [
        { campo: 'identificacion', etiqueta: 'Identificación' },
        {
            campo: 'titulo',
            etiqueta: 'Título',
            tipo: 'select',
            ancho: 'w-40',
            opciones: props.diluciones.map((d) => ({ value: String(d), label: formatTitulo(d) })),
        },
    ];

    return (
        <div className="mt-6">
            <div className="mb-1 flex items-baseline justify-between">
                <TituloBloque>Títulos de inhibición de la hemoaglutinación</TituloBloque>
                {media !== null && <span className="text-xs text-gray-600">Media geométrica: <strong>{media}</strong> ({filas.length} muestras)</span>}
            </div>
            <TablaFilas
                columnas={columnas}
                filas={filas.map((f) => ({ ...f, titulo: f.titulo === '' || f.titulo == null ? '' : String(f.titulo) }))}
                onChange={(nuevas) => onChange({ ...valor, filas: nuevas })}
                errores={errores}
                editable={editable}
                celda={celda}
                maximo={props.maximoFilas}
                textoAgregar="Agregar título"
                textoVacio="Sin títulos capturados."
            />
        </div>
    );
}
