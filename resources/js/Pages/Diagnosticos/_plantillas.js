/** Orden en que se nombran los resultados en el texto. */
const ORDEN = ['negativo', 'positivo', 'sospechoso'];

/**
 * Cantidad por resultado de las muestras capturadas, en el orden de ORDEN:
 * [{ resultado: 'negativo', cantidad: 3 }, { resultado: 'positivo', cantidad: 1 }].
 */
export function gruposDeMuestras(muestras) {
    const total = {};
    for (const m of muestras) {
        const cantidad = parseInt(m.cantidad, 10);
        if (cantidad > 0 && m.resultado) total[m.resultado] = (total[m.resultado] ?? 0) + cantidad;
    }
    return ORDEN.filter((r) => total[r]).map((resultado) => ({ resultado, cantidad: total[resultado] }));
}

/**
 * Texto del resultado con una plantilla del catálogo:
 * "3 SUEROS SANGUINEOS NEGATIVOS Y 1 SUERO SANGUINEO POSITIVO A ANTICUERPOS ...".
 * Sin repetir_muestra, la muestra va sólo en el primer grupo:
 * "4 MUESTRAS DE FLUIDOS ORALES POSITIVOS Y 3 NEGATIVOS A ANTICUERPOS ...".
 */
export function textoDePlantilla(plantilla, grupos) {
    const partes = grupos.map(({ resultado, cantidad }, i) => {
        const muestra = cantidad > 1 ? plantilla.muestra_plural : plantilla.muestra_singular;
        const palabra = resultado.toLocaleUpperCase('es-MX') + (cantidad > 1 ? 'S' : '');
        return i === 0 || plantilla.repetir_muestra ? `${cantidad} ${muestra} ${palabra}` : `${cantidad} ${palabra}`;
    });
    const unidas = partes.length > 1 ? `${partes.slice(0, -1).join(', ')} Y ${partes.at(-1)}` : partes[0] ?? '';

    return `${unidas} ${plantilla.texto}`.replace(/\s+/g, ' ').trim().toLocaleUpperCase('es-MX');
}
