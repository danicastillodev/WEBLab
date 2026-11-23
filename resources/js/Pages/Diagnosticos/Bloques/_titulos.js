/** 16 → "1:16"; 0 → "<1:2". */
export const formatTitulo = (titulo) => (Number(titulo) === 0 ? '<1:2' : `1:${titulo}`);

/**
 * Media geométrica de los títulos capturados, redondeada: los menores a
 * 1:2 cuentan como 1. Null si no hay títulos.
 */
export function mediaGeometrica(filas) {
    const titulos = filas.map((f) => parseInt(f.titulo, 10)).filter((t) => !Number.isNaN(t));
    if (!titulos.length) return null;
    const suma = titulos.reduce((s, t) => s + Math.log2(Math.max(t, 1)), 0);
    return Math.round(2 ** (suma / titulos.length));
}
