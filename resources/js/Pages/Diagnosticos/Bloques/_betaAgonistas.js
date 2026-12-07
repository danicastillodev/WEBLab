/**
 * Clasifica las concentraciones contra el punto de corte: en o sobre el
 * corte, positiva. Devuelve los grupos con sus identificaciones:
 * [{ resultado: 'negativo', identificaciones: ['A-1', 'A-2'] }, ...].
 */
export function clasificar(filas, puntoCorte) {
    const corte = parseFloat(puntoCorte);
    const grupos = { negativo: [], positivo: [] };
    for (const f of filas) {
        const c = parseFloat(f.concentracion);
        if (!f.identificacion || Number.isNaN(c)) continue;
        grupos[c >= corte ? 'positivo' : 'negativo'].push(f);
    }
    return ['negativo', 'positivo']
        .filter((r) => grupos[r].length)
        .map((resultado) => ({ resultado, filas: grupos[resultado] }));
}

/**
 * Una línea por grupo:
 * "3 MUESTRAS NEGATIVAS A CLENBUTEROL (MENOR A 0.5 PPB)"
 * "1 MUESTRA POSITIVA A CLENBUTEROL (IGUAL O MAYOR A 0.5 PPB): A-3 (2.10 PPB)"
 */
export function lineasResultado(grupos, analito, puntoCorte) {
    return grupos.map(({ resultado, filas }) => {
        const n = filas.length;
        const palabra = `${resultado === 'positivo' ? 'POSITIVA' : 'NEGATIVA'}${n > 1 ? 'S' : ''}`;
        const rango = resultado === 'positivo' ? `IGUAL O MAYOR A ${puntoCorte} PPB` : `MENOR A ${puntoCorte} PPB`;
        const linea = `${n} MUESTRA${n > 1 ? 'S' : ''} ${palabra} A ${analito} (${rango})`;
        if (resultado !== 'positivo') return linea.toLocaleUpperCase('es-MX');
        const detalle = filas.map((f) => `${f.identificacion} (${parseFloat(f.concentracion).toFixed(2)} PPB)`).join(', ');
        return `${linea}: ${detalle}`.toLocaleUpperCase('es-MX');
    });
}
