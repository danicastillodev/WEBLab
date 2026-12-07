import TablaFilas, { TituloBloque } from './_TablaFilas';

const COLUMNAS = [
    { campo: 'muestra', etiqueta: 'Muestra / órgano', ancho: 'w-1/3' },
    { campo: 'microorganismo', etiqueta: 'Microorganismo aislado' },
];

/** Microorganismos aislados, cada uno con la muestra u órgano de donde salió. */
export default function AislamientoBacteriano({ valor, onChange, errores, editable, celda }) {
    return (
        <div className="mt-6">
            <TituloBloque>Aislamientos</TituloBloque>
            <TablaFilas
                columnas={COLUMNAS}
                filas={valor.filas ?? []}
                onChange={(filas) => onChange({ ...valor, filas })}
                errores={errores}
                editable={editable}
                celda={celda}
                maximo={30}
                textoAgregar="Agregar aislamiento"
                textoVacio="Sin aislamientos."
            />
        </div>
    );
}
