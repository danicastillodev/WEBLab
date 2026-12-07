import { Head } from '@inertiajs/react';
import { Fragment } from 'react';

/**
 * Reporte de movimientos de notas de pago, carta horizontal. Como la hoja de
 * resultados, lleva su propia hoja de estilos en lugar de Tailwind. El
 * encabezado va en el <thead> y el pie en el <tfoot> de la tabla para que el
 * navegador los repita en cada hoja impresa.
 */
const ESTILOS = `
    @page {
        size: letter landscape;
        margin: 8mm;
    }

    .movs-fondo {
        background: #f3f4f6;
        padding: 0 0 24px;
        min-height: 100vh;
    }

    .movs {
        width: 263mm;
        margin: 0 auto;
        padding: 8mm;
        box-sizing: border-box;
        background: #fff;
        color: #000;
        font-family: Tahoma, Verdana, Arial, Helvetica, sans-serif;
        font-size: 7pt;
        line-height: 1.25;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
    }

    .movs p { margin: 0; }

    .movs table { width: 100%; border-collapse: collapse; }

    .movs-membrete {
        display: grid;
        grid-template-columns: 30mm 1fr 30mm;
        align-items: start;
    }

    .movs-logo { width: 24mm; height: auto; }

    .movs-centro { text-align: center; }

    .movs-razon {
        font-family: Arial, Helvetica, sans-serif;
        font-size: 17pt;
        font-style: italic;
    }

    .movs-laboratorio { font-weight: bold; font-size: 7pt; }

    .movs-titulo { margin-top: 4mm; font-weight: bold; font-size: 8pt; }

    .movs-fecha-impresion { text-align: right; font-size: 6.5pt; }

    .movs th {
        padding: 6mm 1mm 1mm;
        font-weight: bold;
        text-align: left;
        vertical-align: bottom;
    }

    .movs td { padding: 0.4mm 1mm; vertical-align: top; }

    .movs .num { text-align: right; white-space: nowrap; }

    .movs-nota td { border-top: 1px solid #555; }

    .movs-nota-concepto { font-weight: bold; }

    .movs-resumen {
        margin-top: 10mm;
        margin-left: auto;
        width: auto !important;
        font-size: 9pt;
        break-inside: avoid;
    }

    .movs-resumen th,
    .movs-resumen td { padding: 1mm 0 1mm 10mm; text-align: right; }

    .movs-resumen th {
        text-decoration: underline;
        font-size: 8pt;
    }

    .movs-resumen-etiqueta { font-weight: bold; font-size: 8pt; }

    .movs-saldo td { padding-top: 6mm; }

    .movs-saldo-valor {
        font-weight: bold;
        border-bottom: 3px double #000;
    }

    .movs-pie td { padding-top: 6mm; font-size: 6.5pt; }

    .movs-pie-fila { display: flex; justify-content: space-between; gap: 6mm; }

    .movs-vacio { padding: 10mm 0 !important; text-align: center; color: #555; }

    @media print {
        html, body { background: #fff; }

        .no-imprimir { display: none !important; }

        .movs-fondo { background: #fff; padding: 0; min-height: 0; }

        .movs { width: auto; padding: 0; box-shadow: none; }
    }
`;

const moneda = new Intl.NumberFormat('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Número con separador de miles y dos decimales; vacío si no hay valor. */
const importe = (valor) => (valor === null || valor === undefined ? '' : moneda.format(valor));

const entero = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 2 });

const COLUMNAS = 14;

function Membrete({ laboratorio, encabezado, fechaImpresion }) {
    const filtros = [
        `Documentos: ${encabezado.documentos}`,
        `Especies: ${encabezado.especie}`,
        encabezado.cliente && `Cliente: ${encabezado.cliente}`,
        encabezado.concepto && `Concepto: ${encabezado.concepto}`,
    ].filter(Boolean).join(', ');

    return (
        <div className="movs-membrete">
            <img src="/images/logo.png" alt="Logo" className="movs-logo" />
            <div className="movs-centro">
                <p className="movs-razon">{laboratorio?.razon_social}</p>
                <p className="movs-laboratorio">{laboratorio?.nombre_laboratorio}</p>
                <p className="movs-titulo">Reporte de movimientos de notas de pago</p>
                <p>Del {encabezado.desde} Al {encabezado.hasta}</p>
                <p>{filtros}</p>
            </div>
            <p className="movs-fecha-impresion">{fechaImpresion}</p>
        </div>
    );
}

function Pie({ laboratorio }) {
    const domicilio = laboratorio && [
        laboratorio.colonia,
        laboratorio.municipio?.nombre,
        laboratorio.estado?.nombre,
    ].filter(Boolean).join(', ');

    return (
        <div>
            <div className="movs-pie-fila">
                <span>{laboratorio?.direccion}</span>
                {laboratorio?.telefono && <span>Tels: {laboratorio.telefono}</span>}
            </div>
            <div className="movs-pie-fila">
                <span>{domicilio}</span>
                {laboratorio?.email && <span>E-mail: {laboratorio.email}</span>}
            </div>
        </div>
    );
}

function Resumen({ totales }) {
    return (
        <table className="movs-resumen">
            <thead>
                <tr>
                    <td />
                    <th>CARGOS</th>
                    <th>ABONOS</th>
                </tr>
            </thead>
            <tbody>
                {[['SUBTOTAL:', 'subtotal'], ['IVA:', 'iva'], ['TOTAL:', 'total']].map(([etiqueta, campo]) => (
                    <tr key={campo}>
                        <td className="movs-resumen-etiqueta">{etiqueta}</td>
                        <td>{importe(totales.cargos[campo])}</td>
                        <td>{importe(totales.abonos[campo])}</td>
                    </tr>
                ))}
                <tr className="movs-saldo">
                    <td />
                    <td className="movs-resumen-etiqueta">SALDO:</td>
                    <td><span className="movs-saldo-valor">${importe(totales.saldo)}</span></td>
                </tr>
            </tbody>
        </table>
    );
}

function Movimiento({ m }) {
    return (
        <>
            <tr className="movs-nota">
                <td>{m.documento}</td>
                <td className="num">{entero.format(m.folio)}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{m.fecha}</td>
                <td>{m.cliente}</td>
                <td>{m.rfc}</td>
                <td />
                <td className="movs-nota-concepto" colSpan={3}>{m.concepto?.toUpperCase()}</td>
                <td className="num movs-nota-concepto">{importe(m.subtotal)}</td>
                <td className="num movs-nota-concepto">{importe(m.iva)}</td>
                <td className="num movs-nota-concepto">{importe(m.importe)}</td>
                <td className="num">{importe(m.cargo)}</td>
                <td className="num">{importe(m.abono)}</td>
            </tr>
            {m.conceptos.map((c, i) => (
                <tr key={i}>
                    <td colSpan={5} />
                    <td>{c.cantidad === null ? '' : entero.format(c.cantidad)}</td>
                    <td>{c.descripcion}</td>
                    <td>{c.especie}</td>
                    <td>{c.area}</td>
                    <td className="num">{importe(c.precio_unitario)}</td>
                    <td className="num">{importe(c.iva)}</td>
                    <td className="num">{importe(c.importe)}</td>
                    <td colSpan={2} />
                </tr>
            ))}
        </>
    );
}

export default function MovimientosNotasPagoReporte({ movimientos, totales, encabezado, datosGenerales, fechaImpresion }) {
    return (
        <>
            <Head title="Movimientos de notas de pago" />
            <style>{ESTILOS}</style>

            <div className="movs-fondo">
                <div className="no-imprimir flex items-center gap-4 p-4">
                    <button
                        type="button"
                        onClick={() => window.history.back()}
                        className="text-sm text-indigo-600 hover:text-indigo-900"
                    >
                        ← Volver a los filtros
                    </button>
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover"
                    >
                        Imprimir
                    </button>
                    <span className="text-sm text-gray-500">
                        {movimientos.length} {movimientos.length === 1 ? 'documento' : 'documentos'}
                    </span>
                </div>

                <div className="movs">
                    <table>
                        <colgroup>
                            {[7, 4.5, 10, 13, 8, 3, 14, 6, 6.5, 5.5, 5, 5.5, 6, 6].map((ancho, i) => (
                                <col key={i} style={{ width: `${ancho}%` }} />
                            ))}
                        </colgroup>
                        <thead>
                            <tr>
                                <td colSpan={COLUMNAS} style={{ padding: 0 }}>
                                    <Membrete laboratorio={datosGenerales} encabezado={encabezado} fechaImpresion={fechaImpresion} />
                                </td>
                            </tr>
                            <tr>
                                <th>Docto.</th>
                                <th className="num">Folio</th>
                                <th>Fecha</th>
                                <th>Cliente</th>
                                <th>RFC</th>
                                <th>Cant.</th>
                                <th>Concepto</th>
                                <th>Especie</th>
                                <th>Area</th>
                                <th className="num">Precio<br />Unitario</th>
                                <th className="num">IVA</th>
                                <th className="num">Importe</th>
                                <th className="num">Cargo</th>
                                <th className="num">Abono</th>
                            </tr>
                        </thead>
                        <tfoot className="movs-pie">
                            <tr>
                                <td colSpan={COLUMNAS}>
                                    <Pie laboratorio={datosGenerales} />
                                </td>
                            </tr>
                        </tfoot>
                        <tbody>
                            {movimientos.length === 0 && (
                                <tr>
                                    <td colSpan={COLUMNAS} className="movs-vacio">
                                        No hay movimientos con los filtros elegidos.
                                    </td>
                                </tr>
                            )}
                            {movimientos.map((m) => (
                                <Fragment key={m.clave}>
                                    <Movimiento m={m} />
                                </Fragment>
                            ))}
                            {/* El resumen va dentro de la tabla para que el pie quede después. */}
                            <tr>
                                <td colSpan={COLUMNAS} style={{ padding: 0 }}>
                                    <Resumen totales={totales} />
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}
