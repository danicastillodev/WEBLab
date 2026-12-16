/**
 * Etiquetas del resultado de cada muestra. En Bacteriología general (BACTG)
 * no se dice positivo o negativo sino si hubo crecimiento. Debe coincidir con
 * Servicio::etiquetaResultado() en el servidor.
 */
const ETIQUETAS = { negativo: 'Negativo', positivo: 'Positivo', sospechoso: 'Sospechoso' };

const ETIQUETAS_BACTERIOLOGIA_GENERAL = { ...ETIQUETAS, negativo: 'Sin crecimiento', positivo: 'Con crecimiento' };

export const esBacteriologiaGeneral = (servicio) => String(servicio?.siglas ?? '').toUpperCase() === 'BACTG';

export const etiquetasResultado = (servicio) => (
    esBacteriologiaGeneral(servicio) ? ETIQUETAS_BACTERIOLOGIA_GENERAL : ETIQUETAS
);

export const etiquetaResultado = (resultado, servicio) => etiquetasResultado(servicio)[resultado] ?? resultado;
