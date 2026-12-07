import { formatTitulo, mediaGeometrica } from '../Diagnosticos/Bloques/_titulos';

/**
 * Datos propios del área que se capturaron con el diagnóstico (extras) y se
 * imprimen en la hoja de resultados, debajo del texto del resultado. Los
 * hallazgos de Patología van aparte, arriba del resultado.
 */

const INTERPRETACION = { S: 'SENSIBLE', I: 'INTERMEDIO', R: 'RESISTENTE' };
const CRECIMIENTO = { con_crecimiento: 'CON CRECIMIENTO', sin_crecimiento: 'SIN CRECIMIENTO', contaminado: 'CONTAMINADO' };
const BIOQUIMICAS = {
    niacina: 'NIACINA',
    nitratos: 'REDUCCIÓN DE NITRATOS',
    catalasa_68: 'CATALASA A 68 °C',
    pirazinamidasa: 'PIRAZINAMIDASA',
    tch: 'SENSIBILIDAD A TCH',
};

const mayus = (v) => String(v ?? '').toLocaleUpperCase('es-MX');

function Seccion({ titulo, children }) {
    return (
        <div className="reporte-detalle">
            <p className="reporte-etiqueta">{titulo}:</p>
            {children}
        </div>
    );
}

function Tabla({ encabezados, filas }) {
    return (
        <table className="reporte-tabla">
            <thead>
                <tr>{encabezados.map((e) => <th key={e}>{e}</th>)}</tr>
            </thead>
            <tbody>
                {filas.map((celdas, i) => (
                    <tr key={i}>{celdas.map((c, j) => <td key={j}>{c}</td>)}</tr>
                ))}
            </tbody>
        </table>
    );
}

export function Hallazgos({ extras }) {
    const texto = extras?.hallazgos?.texto;
    if (!texto) return null;

    return (
        <div className="reporte-caja">
            <p className="reporte-etiqueta">Hallazgos:</p>
            <p className="reporte-hallazgos">{texto}</p>
        </div>
    );
}

export default function DetalleDiagnostico({ extras }) {
    if (!extras) return null;
    const {
        aislamientos, antibiograma, aislamiento_viral: viral, titulos_hi: titulos,
        beta_agonistas: beta, cultivo_micobacterias: cultivo, eliminacion,
    } = extras;
    const media = titulos?.filas?.length ? mediaGeometrica(titulos.filas) : null;

    return (
        <>
            {aislamientos?.filas?.length > 0 && (
                <Seccion titulo="Aislamientos">
                    <Tabla encabezados={['Muestra', 'Microorganismo aislado']}
                        filas={aislamientos.filas.map((f) => [mayus(f.muestra), <i key="m">{f.microorganismo}</i>])} />
                </Seccion>
            )}

            {antibiograma?.filas?.length > 0 && (
                <Seccion titulo="Antibiograma (Kirby-Bauer)">
                    {antibiograma.microorganismo && <p>MICROORGANISMO: <i>{antibiograma.microorganismo}</i></p>}
                    <Tabla encabezados={['Antibiótico', 'Halo (mm)', 'Interpretación']}
                        filas={antibiograma.filas.map((f) => [mayus(f.antibiotico), f.halo ?? '—', INTERPRETACION[f.interpretacion]])} />
                </Seccion>
            )}

            {viral && (viral.pases || viral.hemoaglutinacion || viral.virus) && (
                <Seccion titulo="Aislamiento en embrión de pollo">
                    <p>
                        {[
                            viral.pases && `PASES: ${viral.pases}`,
                            viral.hemoaglutinacion && `HEMOAGLUTINACIÓN: ${mayus(viral.hemoaglutinacion)}`,
                            viral.virus && `VIRUS IDENTIFICADO: ${mayus(viral.virus)}`,
                        ].filter(Boolean).join(' · ')}
                    </p>
                </Seccion>
            )}

            {titulos?.filas?.length > 0 && (
                <Seccion titulo="Títulos de inhibición de la hemoaglutinación">
                    <Tabla encabezados={['Identificación', 'Título']}
                        filas={titulos.filas.map((f) => [mayus(f.identificacion), formatTitulo(f.titulo)])} />
                    {media !== null && <p>MEDIA GEOMÉTRICA: {media}</p>}
                </Seccion>
            )}

            {beta?.filas?.length > 0 && (
                <Seccion titulo={`${mayus(beta.analito)} (punto de corte ${beta.punto_corte} ppb)`}>
                    <Tabla encabezados={['Identificación', 'Concentración (ppb)', 'Resultado']}
                        filas={beta.filas.map((f) => [
                            mayus(f.identificacion),
                            Number(f.concentracion).toFixed(2),
                            f.concentracion >= beta.punto_corte ? 'POSITIVO' : 'NEGATIVO',
                        ])} />
                </Seccion>
            )}

            {cultivo && (cultivo.identificacion || cultivo.baciloscopia) && (
                <Seccion titulo="Cultivo de micobacterias">
                    <p>
                        {[
                            cultivo.baciloscopia && `BACILOSCOPIA (Z-N): ${mayus(cultivo.baciloscopia)}`,
                            cultivo.stonebrink && `STONEBRINK: ${CRECIMIENTO[cultivo.stonebrink]}`,
                            cultivo.lowenstein_jensen && `LOWENSTEIN-JENSEN: ${CRECIMIENTO[cultivo.lowenstein_jensen]}`,
                            cultivo.semanas && `INCUBACIÓN: ${cultivo.semanas} SEMANAS`,
                        ].filter(Boolean).join(' · ')}
                    </p>
                    {Object.keys(cultivo.bioquimicas ?? {}).length > 0 && (
                        <p>
                            BIOQUÍMICAS: {Object.entries(cultivo.bioquimicas)
                                .map(([clave, lectura]) => `${BIOQUIMICAS[clave] ?? mayus(clave)} ${mayus(lectura)}`)
                                .join(', ')}
                        </p>
                    )}
                    {cultivo.identificacion && <p>IDENTIFICACIÓN: <i>{cultivo.identificacion}</i></p>}
                </Seccion>
            )}

            {eliminacion?.peso_kg && (
                <Seccion titulo="Eliminación">
                    <p>
                        PESO ELIMINADO: {eliminacion.peso_kg} KG
                        {eliminacion.manifiesto && ` · MANIFIESTO: ${mayus(eliminacion.manifiesto)}`}
                    </p>
                </Seccion>
            )}
        </>
    );
}
