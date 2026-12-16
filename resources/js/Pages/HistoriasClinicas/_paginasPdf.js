/**
 * Convierte cada página de un PDF en una imagen (data URL) para imprimirla
 * como anexo de la hoja de resultados: un PDF incrustado no sale en la
 * impresión del navegador. pdf.js se carga sólo cuando hay un PDF que mostrar.
 */

/** Resolución de cada página: 2 × 72 ppp ≈ 144 ppp, suficiente para papel carta. */
const ESCALA = 2;

let cargando = null;

function pdfjs() {
    cargando ??= Promise.all([
        import('pdfjs-dist'),
        import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ]).then(([lib, worker]) => {
        lib.GlobalWorkerOptions.workerSrc = worker.default;
        return lib;
    });

    return cargando;
}

/** @returns {Promise<string[]>} una imagen PNG por página. */
export async function paginasPdf(url) {
    const lib = await pdfjs();
    const documento = await lib.getDocument({ url, withCredentials: true }).promise;

    try {
        const paginas = [];
        for (let n = 1; n <= documento.numPages; n++) {
            const pagina = await documento.getPage(n);
            const viewport = pagina.getViewport({ scale: ESCALA });
            const canvas = document.createElement('canvas');
            canvas.width = Math.ceil(viewport.width);
            canvas.height = Math.ceil(viewport.height);
            await pagina.render({ canvas, viewport }).promise;
            paginas.push(canvas.toDataURL('image/png'));
            pagina.cleanup();
        }

        return paginas;
    } finally {
        documento.destroy();
    }
}
