/**
 * Cantidad del análisis desglosada por tipo de muestra, en el orden en que
 * se capturaron: [{ cantidad: 3, tipo: 'SUERO SANGUINEO' }, ...]. Sin tipos,
 * sólo la cantidad del análisis.
 */
export function desgloseMuestras(analisis) {
    const tipos = analisis.tipos_muestra ?? [];
    return tipos.length
        ? tipos.map((t) => ({ cantidad: t.pivot?.cantidad ?? '', tipo: t.nombre }))
        : [{ cantidad: analisis.cantidad, tipo: analisis.tipo_muestra?.nombre ?? '' }];
}
