/**
 * Aretes (identificadores) de una fila, separados por espacios, comas o
 * punto y coma: "12334, 12335 12336" → ["12334", "12335", "12336"].
 */
export const listaAretes = (aretes) => String(aretes ?? '').split(/[\s,;]+/).filter(Boolean);
