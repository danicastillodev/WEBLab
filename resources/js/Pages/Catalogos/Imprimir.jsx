import { Head, Link } from '@inertiajs/react';
import { useEffect, useRef } from 'react';

/**
 * Lista entera de un catálogo para imprimir (ver ImprimeCatalogo en el
 * servidor, que define columnas y filas). Como los demás formatos, lleva su
 * propia hoja de estilos en lugar de Tailwind. El membrete va en el <thead>
 * para que el navegador lo repita en cada hoja impresa.
 */
const estilos = (horizontal) => `
    @page {
        size: letter ${horizontal ? 'landscape' : 'portrait'};
        margin: 10mm 10mm 14mm;

        @bottom-right {
            content: "Página " counter(page) " de " counter(pages);
            font: 7pt Arial, Helvetica, sans-serif;
        }
    }

    .lista-fondo {
        background: #f3f4f6;
        padding-bottom: 24px;
        min-height: 100vh;
    }

    .lista {
        width: ${horizontal ? 279.4 : 215.9}mm;
        margin: 0 auto;
        padding: 10mm;
        box-sizing: border-box;
        background: #fff;
        color: #000;
        font-family: Arial, Helvetica, sans-serif;
        font-size: 8.5pt;
        line-height: 1.3;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
    }

    .lista p { margin: 0; }

    .lista table { width: 100%; border-collapse: collapse; }

    .lista-membrete {
        display: grid;
        grid-template-columns: 32mm 1fr 32mm;
        align-items: start;
        padding-bottom: 4mm;
        font-weight: normal;
    }

    .lista-logo { width: 18mm; height: auto; }

    .lista-centro { text-align: center; }

    .lista-razon { font-size: 13pt; font-style: italic; }

    .lista-titulo { margin-top: 2mm; font-size: 11pt; font-weight: bold; }

    .lista-datos { text-align: right; font-size: 7pt; }

    .lista th {
        padding: 1.2mm 1.5mm;
        border-bottom: 1.5px solid #000;
        font-weight: bold;
        text-align: left;
        vertical-align: bottom;
    }

    .lista tbody td {
        padding: 1mm 1.5mm;
        border-bottom: 1px solid #ccc;
        vertical-align: top;
        overflow-wrap: break-word;
    }

    .lista tbody tr { break-inside: avoid; }

    .lista .lista-vacio { padding: 10mm 0; text-align: center; color: #555; }

    @media print {
        html, body { background: #fff; }

        .no-imprimir { display: none !important; }

        .lista-fondo { background: #fff; padding: 0; min-height: 0; }

        .lista { width: auto; padding: 0; box-shadow: none; }
    }
`;

export default function Imprimir({ titulo, columnas, filas, filtros, horizontal, volver, datosGenerales, fechaImpresion }) {
    const logo = useRef(null);
    const total = `${filas.length} ${filas.length === 1 ? 'registro' : 'registros'}`;

    // Abre el diálogo de impresión en cuanto el logo está listo, para que no
    // salga en blanco; si el logo falla, imprime de todos modos.
    useEffect(() => {
        let vigente = true;
        const imprimir = () => vigente && window.print();
        logo.current.decode().then(imprimir, imprimir);

        return () => {
            vigente = false;
        };
    }, []);

    return (
        <>
            <Head title={`${titulo} - Lista`} />
            <style>{estilos(horizontal)}</style>

            <div className="lista-fondo">
                <div className="no-imprimir flex items-center gap-4 p-4">
                    <Link href={volver} className="text-sm text-indigo-600 hover:text-indigo-900">
                        ← Volver al listado
                    </Link>
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover"
                    >
                        Imprimir
                    </button>
                    <span className="text-sm text-gray-500">{total}</span>
                </div>

                <div className="lista">
                    <table>
                        <thead>
                            <tr>
                                <td colSpan={columnas.length}>
                                    <div className="lista-membrete">
                                        <img ref={logo} src="/images/logo.png" alt="Logo" className="lista-logo" />
                                        <div className="lista-centro">
                                            <p className="lista-razon">{datosGenerales?.razon_social}</p>
                                            <p>{datosGenerales?.nombre_laboratorio}</p>
                                            <p className="lista-titulo">{titulo}</p>
                                            {filtros.length > 0 && <p>{filtros.join(' · ')}</p>}
                                        </div>
                                        <div className="lista-datos">
                                            <p>{fechaImpresion}</p>
                                            <p>{total}</p>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <tr>
                                {columnas.map((columna) => (
                                    <th key={columna}>{columna}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {filas.length === 0 && (
                                <tr>
                                    <td colSpan={columnas.length} className="lista-vacio">No hay registros para imprimir.</td>
                                </tr>
                            )}
                            {filas.map((celdas, i) => (
                                <tr key={i}>
                                    {celdas.map((celda, j) => (
                                        <td key={j}>{celda === null || celda === '' ? '—' : celda}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}
