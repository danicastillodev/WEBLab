/**
 * Para quien no tiene el permiso de imprimir historias clínicas: la página es
 * sólo una vista previa. Si aun así se manda imprimir desde el navegador
 * (Ctrl/Cmd + P), sale este aviso en lugar del documento.
 */
const ESTILOS = `
    .sin-permiso-imprimir-aviso { display: none; }

    @media print {
        body * { visibility: hidden !important; }
        .sin-permiso-imprimir-aviso,
        .sin-permiso-imprimir-aviso * { visibility: visible !important; }
        .sin-permiso-imprimir-aviso {
            display: block !important;
            position: fixed;
            inset: 0;
            padding: 2cm;
            font: 14pt sans-serif;
        }
    }
`;

export const MENSAJE_SIN_PERMISO = 'No tienes permiso para imprimir.';

export default function SinPermisoImprimir() {
    return (
        <>
            <style>{ESTILOS}</style>
            <div className="sin-permiso-imprimir-aviso">
                No tienes permiso para imprimir este documento. Solicítalo a un administrador.
            </div>
        </>
    );
}
