import { Head, Link } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import DetalleDiagnostico from './_detalleDiagnostico';
import { paginasPdf } from './_paginasPdf';
import { esBacteriologiaGeneral, etiquetaResultado } from '../Diagnosticos/_resultados';
import SinPermisoImprimir, { MENSAJE_SIN_PERMISO } from '@/Components/SinPermisoImprimir';

/**
 * Hoja de resultados (formato F070), tamaño carta. Como el ticket, lleva su
 * propia hoja de estilos en lugar de Tailwind: las medidas son de papel y el
 * resultado no debe depender del tema (claro u oscuro) de la aplicación.
 */
const ESTILOS = `
    @page {
        size: letter;
        margin: 10mm;
    }

    .reporte-fondo {
        background: #f3f4f6;
        padding: 24px 0;
    }

    .reporte {
        width: 196mm;
        min-height: 259mm;
        margin: 0 auto 24px;
        padding: 8mm;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        background: #fff;
        color: #000;
        font-family: Arial, Helvetica, sans-serif;
        font-size: 8.5pt;
        line-height: 1.3;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
    }

    .reporte p { margin: 0; }

    .reporte-encabezado {
        display: flex;
        align-items: center;
        gap: 4mm;
    }

    .reporte-logo { width: 32mm; height: auto; }

    .reporte-razon {
        font-size: 18pt;
        line-height: 1.15;
        white-space: nowrap;
        font-style: italic;
        color: #1e3a8a;
        text-align: center;
    }

    .reporte-laboratorio {
        font-weight: bold;
        text-align: center;
        font-size: 11pt;
        margin-top: 1mm;
    }

    .reporte-titulo {
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        align-items: end;
        margin-top: 3mm;
        padding-bottom: 1mm;
        border-bottom: 1.5px solid #1e3a8a;
        font-weight: bold;
    }

    .reporte-titulo span:nth-child(2) { font-size: 12pt; }

    .reporte-caja {
        border: 1px solid #000;
        padding: 2mm 3mm;
        margin-top: 2mm;
    }

    .reporte-fila {
        display: flex;
        gap: 4mm;
    }

    .reporte-fila > * { flex: 1; }

    /* Cada dato ocupa sólo lo que mide, uno tras otro. */
    .reporte-fila-continua { gap: 8mm; }
    .reporte-fila-continua > * { flex: none; }

    .reporte-etiqueta {
        font-weight: bold;
        color: #1e3a8a;
        margin-right: 1.5mm;
    }

    .reporte-caso {
        font-size: 13pt;
        font-weight: bold;
    }

    .reporte-fechas { text-align: right; }

    .reporte-normas {
        margin-top: 2mm;
        font-size: 7.5pt;
        text-align: justify;
    }

    .reporte-resultado {
        flex: 1;
        min-height: 45mm;
        display: flex;
        align-items: flex-start;
        gap: 4mm;
    }

    .reporte-resultado-cuerpo {
        flex: 1;
        min-width: 0;
    }

    .reporte-resultado-texto {
        margin-top: 1mm;
        text-transform: uppercase;
    }

    .reporte-resultado-texto ul,
    .reporte-resultado-texto ol { margin: 0; padding-left: 5mm; }

    .reporte-detalle { margin-top: 2mm; }

    .reporte-tabla {
        border-collapse: collapse;
        margin-top: 1mm;
        font-size: 8pt;
    }

    .reporte-tabla th,
    .reporte-tabla td {
        border: 1px solid #9ca3af;
        padding: 0.5mm 2mm;
        text-align: left;
    }

    .reporte-tabla th { background: #eef2ff; }

    .reporte-firmas {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12mm;
        align-items: end;
        min-height: 28mm;
    }

    .reporte-firma {
        border-top: 1px solid #000;
        padding-top: 1mm;
        text-align: center;
        text-transform: uppercase;
    }

    .reporte-firma strong { display: block; text-transform: none; }

    .reporte-pie {
        display: flex;
        justify-content: space-between;
        gap: 6mm;
        margin-top: 2mm;
        font-size: 7pt;
    }

    .reporte-qr {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1mm;
        margin-top: 6mm;
        font-size: 6.5pt;
        text-align: center;
    }

    .reporte-qr svg { width: 26mm; height: 26mm; }

    .reporte-pie-datos {
        display: grid;
        grid-template-columns: auto auto;
        column-gap: 4mm;
        white-space: nowrap;
    }

    .reporte-anexo-titulo {
        display: flex;
        justify-content: space-between;
        gap: 4mm;
        border-bottom: 1px solid #000;
        padding-bottom: 1mm;
        margin-bottom: 3mm;
        font-size: 9pt;
    }

    .reporte-anexo-imagen {
        display: block;
        max-width: 100%;
        max-height: 235mm;
        margin: 0 auto;
        object-fit: contain;
    }

    @media print {
        html, body { background: #fff; }

        .no-imprimir { display: none !important; }

        .reporte-fondo { background: #fff; padding: 0; }

        .reporte {
            width: auto;
            min-height: 257mm;
            margin: 0;
            padding: 0;
            box-shadow: none;
            break-after: page;
        }

        .reporte:last-child { break-after: auto; }
    }
`;

const LEYENDA = 'Prohibida la reproducción total o parcial de este documento sin el permiso por escrito de los encargados del Laboratorio. '
    + 'No es válido sin las firmas y sello oficial. El presente ampara sólo las muestras sometidas a los análisis mencionados.';

/** "2026-08-27..." → "27/08/2026". */
function fecha(valor) {
    if (!valor) return '';
    const [y, m, d] = String(valor).slice(0, 10).split('-');
    return y && m && d ? `${d}/${m}/${y}` : String(valor);
}

function edad(historia) {
    if (!historia.edad_unidad || ['NR', 'NA'].includes(historia.edad_unidad)) return 'N/R';
    return [historia.edad_valor, historia.edad_unidad].filter(Boolean).join(' ');
}

const nombreCompleto = (p) => [p?.nombre, p?.apellidos].filter(Boolean).join(' ');

function Dato({ etiqueta, children }) {
    return (
        <p>
            <span className="reporte-etiqueta">{etiqueta}:</span>
            {children}
        </p>
    );
}

/** Sin texto capturado, el resultado se arma con las muestras trabajadas. */
function Resultado({ diagnostico, servicio }) {
    // En Bacteriología general se imprime "Con crecimiento" / "Sin crecimiento".
    const textoResultado = (r) => (esBacteriologiaGeneral(servicio) ? etiquetaResultado(r, servicio) : r);

    if (diagnostico.resultado) {
        return <div className="reporte-resultado-texto" dangerouslySetInnerHTML={{ __html: diagnostico.resultado }} />;
    }

    return (
        <div className="reporte-resultado-texto">
            {(diagnostico.muestras ?? []).map((m) => (
                <p key={m.id}>
                    {m.cantidad} {m.identificacion}{m.resultado ? `: ${textoResultado(m.resultado)}` : ''}
                    {m.aretes ? ` (ARETES: ${m.aretes})` : ''}
                </p>
            ))}
        </div>
    );
}

const RAZON_MAXIMO_PT = 22;

/**
 * Razón social en una sola línea, con la letra más grande que cabe junto al
 * logo (hasta RAZON_MAXIMO_PT). La hoja mide lo mismo en pantalla y en papel,
 * así que el tamaño calculado aquí es el que se imprime.
 */
function RazonSocial({ texto }) {
    const ref = useRef(null);

    useLayoutEffect(() => {
        const ajustar = () => {
            const el = ref.current;
            if (!el) return;
            el.style.fontSize = `${RAZON_MAXIMO_PT}pt`;
            const proporcion = el.clientWidth / el.scrollWidth;
            if (proporcion < 1) el.style.fontSize = `${Math.floor(RAZON_MAXIMO_PT * proporcion * 10) / 10}pt`;
        };
        ajustar();
        document.fonts?.ready.then(ajustar);
    }, [texto]);

    return <p ref={ref} className="reporte-razon">{texto}</p>;
}

/**
 * Páginas que se imprimen tras la hoja: una por imagen y una por cada página
 * de cada PDF (convertida en imagen). Mientras se convierten los PDF,
 * cargando es true y no se debe imprimir.
 */
function usePaginasAnexos(anexos) {
    const [pdfs, setPdfs] = useState({});
    const pendientes = anexos.filter((a) => a.tipo === 'pdf' && !(a.id in pdfs));

    useEffect(() => {
        let vigente = true;
        anexos.filter((a) => a.tipo === 'pdf').forEach((anexo) => {
            paginasPdf(anexo.url)
                .then((paginas) => vigente && setPdfs((p) => ({ ...p, [anexo.id]: paginas })))
                .catch(() => vigente && setPdfs((p) => ({ ...p, [anexo.id]: null })));
        });
        return () => { vigente = false; };
    }, [anexos]);

    const paginas = anexos.flatMap((anexo) => {
        if (anexo.tipo === 'imagen') return [{ key: anexo.id, nombre: anexo.nombre, src: anexo.url }];
        if (anexo.tipo !== 'pdf' || !pdfs[anexo.id]) return [];
        const total = pdfs[anexo.id].length;
        return pdfs[anexo.id].map((src, i) => ({
            key: `${anexo.id}-${i}`,
            nombre: total > 1 ? `${anexo.nombre} (pág. ${i + 1} de ${total})` : anexo.nombre,
            src,
        }));
    });

    const fallidos = anexos.filter((a) => a.tipo === 'pdf' && pdfs[a.id] === null).map((a) => a.nombre);

    return { paginas, cargando: pendientes.length > 0, fallidos };
}

/** Una página por anexo imprimible, después de la hoja. */
function PaginasAnexos({ paginas, caso }) {
    return paginas.map((pagina, i) => (
        <div key={pagina.key} className="reporte">
            <div className="reporte-anexo-titulo">
                <strong>Anexo {i + 1} de {paginas.length} · Caso {caso}</strong>
                <span>{pagina.nombre}</span>
            </div>
            <img src={pagina.src} alt={pagina.nombre} className="reporte-anexo-imagen" />
        </div>
    ));
}

function Hoja({ historia, muestra, numero, total, datosGenerales, usuario, fechaImpresion, impresiones, firmaAnalista, anexos = [] }) {
    const diagnostico = muestra.diagnostico;
    const medicoMuestra = historia.medico_muestra;
    const servicio = muestra.servicio ?? {};
    const caso = [historia.numero_caso, servicio.siglas].filter(Boolean).join('-');

    // "Realizado en": cuántas muestras se trabajaron y de qué tipo.
    const trabajadas = (diagnostico.muestras ?? []).reduce((suma, m) => suma + Number(m.cantidad || 0), 0) || muestra.cantidad;
    // Con varios tipos, cada uno con su cantidad capturada en la historia.
    const tipos = muestra.tipos_muestra ?? [];
    const realizadoEn = tipos.length > 1
        ? (muestra.tipos_muestra ?? []).map((t) => `${t.pivot?.cantidad ?? ''} ${t.nombre}`.trim()).join(', ')
        : [trabajadas, tipos[0]?.nombre].filter(Boolean).join(' ');

    const direccion = historia.direccion;
    const calle = direccion
        ? [`${direccion.calle} ${direccion.numero_exterior ?? ''}`.trim(), direccion.colonia].filter(Boolean).join(' ')
        : '';
    const explotacion = historia.explotacion;
    const lugarExplotacion = explotacion
        ? [explotacion.nombre, explotacion.direccion, explotacion.municipio?.nombre, explotacion.estado?.nombre].filter(Boolean).join(', ')
        : '';

    const laboratorio = datosGenerales;
    const domicilio = laboratorio
        ? [laboratorio.direccion, laboratorio.colonia, laboratorio.municipio?.nombre, laboratorio.estado?.nombre].filter(Boolean).join(', ')
        : '';

    return (
        <div className="reporte">
            <div className="reporte-encabezado">
                <img src="/images/logo.png" alt="Logo" className="reporte-logo" />
                <div style={{ flex: 1, minWidth: 0 }}>
                    <RazonSocial texto={laboratorio?.razon_social} />
                    <p className="reporte-laboratorio">{laboratorio?.nombre_laboratorio}</p>
                </div>
            </div>

            <div className="reporte-titulo">
                <span>F070</span>
                <span>Informe de resultados</span>
                <span />
            </div>

            <div className="reporte-caja">
                <div className="reporte-fila">
                    <p className="reporte-caso"><span className="reporte-etiqueta">Caso:</span>{caso}</p>
                    <div className="reporte-fechas">
                        <Dato etiqueta="Fecha Recepción">{fecha(historia.fecha_recepcion)}</Dato>
                        <Dato etiqueta="Fecha Realización">{fecha(diagnostico.fecha_realizacion)}</Dato>
                        <Dato etiqueta="Fecha Emisión">{fecha(diagnostico.fecha_emision)}</Dato>
                    </div>
                </div>
                <div style={{ marginTop: '2mm' }}>
                    <Dato etiqueta="Propietario">{nombreCompleto(historia.propietario)}</Dato>
                    <Dato etiqueta="Dirección">{calle}</Dato>
                    <div className="reporte-fila reporte-fila-continua">
                        <Dato etiqueta="Municipio">{direccion?.municipio?.nombre}</Dato>
                        <Dato etiqueta="Estado">{direccion?.estado?.nombre}</Dato>
                    </div>
                </div>
            </div>

            <div className="reporte-caja">
                <div className="reporte-fila">
                    <Dato etiqueta="Especie">{historia.especie?.nombre}</Dato>
                    <Dato etiqueta="Raza">{historia.raza?.nombre}</Dato>
                    <Dato etiqueta="Sexo">{historia.sexo}</Dato>
                    <Dato etiqueta="Edad">{edad(historia)}</Dato>
                </div>
                <div style={{ marginTop: '2mm' }}>
                    <Dato etiqueta="Explotación">{lugarExplotacion}</Dato>
                </div>
                <div className="reporte-fila reporte-fila-continua">
                    <Dato etiqueta="Función Zootécnica">{historia.funcionZootecnica?.nombre}</Dato>
                    <Dato etiqueta="Cantidad de Animales">{historia.animales_explotacion ?? 'N/R'}</Dato>
                </div>
                <div className="reporte-fila" style={{ marginTop: '1mm' }}>
                    <Dato etiqueta="Análisis">{servicio.descripcion}</Dato>
                    <Dato etiqueta="Realizado en">{realizadoEn}</Dato>
                </div>
                <div className="reporte-fila" style={{ marginTop: '2mm' }}>
                    <Dato etiqueta="Método">{servicio.metodo?.nombre}</Dato>
                </div>
               
            </div>

            {(servicio.normas ?? []).length > 0 && (
                <div className="reporte-normas">
                    {servicio.normas.map((norma) => (
                        norma.descripcion
                            ? <p key={norma.id} dangerouslySetInnerHTML={{ __html: norma.descripcion }} />
                            : <p key={norma.id}>{norma.nombre}</p>
                    ))}
                </div>
            )}

            <div className="reporte-caja reporte-resultado">
                <div className="reporte-resultado-cuerpo">
                    <p className="reporte-etiqueta">Resultado:</p>
                    <Resultado diagnostico={diagnostico} servicio={servicio} />
                    <DetalleDiagnostico extras={diagnostico.extras} />
                    {anexos.length > 0 && (
                        <p style={{ marginTop: '2mm' }}>
                            <span className="reporte-etiqueta">Anexos:</span>
                            {anexos.map((a) => a.nombre).join(', ')}
                        </p>
                    )}
                </div>
                {muestra.url_validacion && (
                    <div className="reporte-qr">
                        <QRCodeSVG value={muestra.url_validacion} level="M" marginSize={0} />
                        <span>Valide este resultado</span>
                    </div>
                )}
            </div>

            <div className="reporte-caja reporte-firmas">
                <div className="reporte-firma">
                    {firmaAnalista}
                    <strong>Analista</strong>
                </div>
                <div className="reporte-firma">
                    {laboratorio?.jefe_laboratorio}
                    <strong>Jefe de laboratorio</strong>
                </div>
            </div>

            <div className="reporte-caja">
                <Dato etiqueta="Comentarios">{muestra.notas}</Dato>
            </div>

            <div className="reporte-pie">
                <div>
                    <p>{LEYENDA}</p>
                    <p style={{ fontWeight: 'bold' }}>El presente resultado invalida impresiones anteriores del mismo.</p>
                    {domicilio && <p style={{ marginTop: '2mm' }}>{domicilio}</p>}
                </div>
                <div className="reporte-pie-datos">
                    <span>Fecha Impresión: {fechaImpresion}</span>
                    <span />
                    <span>Num. Impresión: {impresiones}</span>
                    <span>Diag. {numero} de {total}</span>
                    <span>Usuario: {usuario}</span>
                    <span>Pág. 1 de 1</span>
                    {laboratorio?.telefono && <span>Tel: {laboratorio.telefono}</span>}
                    <span />
                    {laboratorio?.email && <span>E-mail: {laboratorio.email}</span>}
                </div>
            </div>
        </div>
    );
}

/**
 * Vista previa de la hoja de un análisis. Verla no cuenta como impresión: el
 * botón Imprimir registra la impresión (suma uno al número de impresión) y
 * luego abre el diálogo de impresión con la hoja ya actualizada.
 */
export default function Resultados({ historia, muestra, numero, total, datosGenerales, firmaAnalista, usuario, fechaImpresion, anexos = [], puedeImprimir = false, puedeReimprimir = false }) {
    const [impresion, setImpresion] = useState({
        impresiones: muestra.diagnostico?.impresiones ?? 0,
        fechaImpresion,
    });
    const [imprimiendo, setImprimiendo] = useState(false);
    const [porImprimir, setPorImprimir] = useState(false);
    const [error, setError] = useState(null);
    const anexosImpresos = usePaginasAnexos(anexos);

    // Se imprime después de que la hoja muestra el nuevo número de impresión.
    useEffect(() => {
        if (!porImprimir) return;
        setPorImprimir(false);
        window.print();
    }, [porImprimir]);

    // Si el análisis ya se imprimió, volver a imprimirlo es una reimpresión,
    // que lleva su propio permiso.
    const esReimpresion = impresion.impresiones > 0;
    const permitido = esReimpresion ? puedeReimprimir : puedeImprimir;

    const imprimir = async () => {
        setImprimiendo(true);
        setError(null);
        try {
            const { data } = await axios.post(route('historias-clinicas.imprimir-resultado', [historia.id, muestra.id]));
            setImpresion({ impresiones: data.impresiones, fechaImpresion: data.fechaImpresion });
            setPorImprimir(true);
        } catch {
            setError('No se pudo registrar la impresión. Intenta de nuevo.');
        } finally {
            setImprimiendo(false);
        }
    };

    return (
        <>
            <Head title={`Vista previa caso ${historia.numero_caso} — ${muestra.servicio?.siglas ?? ''}`} />
            <style>{ESTILOS}</style>

            <div className="no-imprimir flex items-center gap-4 p-4">
                <Link
                    href={route('historias-clinicas.resultados', historia.id)}
                    className="text-sm text-indigo-600 hover:text-indigo-900"
                >
                    ← Volver a los análisis
                </Link>
                <span className="text-sm font-medium text-gray-500">Vista previa</span>
                {permitido ? (
                    <button
                        type="button"
                        onClick={imprimir}
                        disabled={imprimiendo || anexosImpresos.cargando}
                        className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover disabled:opacity-50"
                    >
                        {imprimiendo ? 'Imprimiendo…' : esReimpresion ? 'Reimprimir' : 'Imprimir'}
                    </button>
                ) : (
                    <span className="text-sm text-gray-500">
                        {esReimpresion ? 'No tienes permiso para reimprimir.' : MENSAJE_SIN_PERMISO}
                    </span>
                )}
                {anexosImpresos.cargando && <span className="text-sm text-gray-500">Preparando anexos…</span>}
                {anexosImpresos.fallidos.length > 0 && (
                    <span className="text-sm text-red-600">No se pudo preparar para imprimir: {anexosImpresos.fallidos.join(', ')}</span>
                )}
                {error && <span className="text-sm text-red-600">{error}</span>}
            </div>
            {/* Tras la primera impresión el análisis ya cuenta como impreso; esa
                impresión todavía debe salir aunque no haya permiso de reimprimir. */}
            {!permitido && !porImprimir && <SinPermisoImprimir />}

            <div className="reporte-fondo">
                <Hoja
                    historia={historia}
                    muestra={muestra}
                    numero={numero}
                    total={total}
                    datosGenerales={datosGenerales}
                    firmaAnalista={firmaAnalista}
                    usuario={usuario}
                    fechaImpresion={impresion.fechaImpresion}
                    impresiones={impresion.impresiones}
                    anexos={anexos}
                />
                <PaginasAnexos paginas={anexosImpresos.paginas} caso={[historia.numero_caso, muestra.servicio?.siglas].filter(Boolean).join('-')} />
            </div>
        </>
    );
}
