import AislamientoBacteriano from './AislamientoBacteriano';
import AislamientoViral from './AislamientoViral';
import Antibiograma from './Antibiograma';
import BetaAgonistas from './BetaAgonistas';
import Eliminacion from './Eliminacion';
import GeneradorBrucella from './GeneradorBrucella';
import GeneradorMuestras from './GeneradorMuestras';
import GeneradorSerologia from './GeneradorSerologia';
import GeneradorTuberculosis from './GeneradorTuberculosis';
import InformacionAdicional from './InformacionAdicional';
import Observaciones from './Observaciones';
import TitulosHi from './TitulosHi';

/**
 * Componentes de los bloques de captura, por la misma clave que su clase en
 * app/Diagnosticos/Bloques, y dónde van en el formulario:
 *   'despues_de_las_muestras' datos propios del área, entre las muestras y el resultado
 *   'antes_del_resultado'    pegado arriba del editor del resultado
 *   'despues_del_resultado'  debajo del editor del resultado
 *
 * Cada componente recibe:
 *   props               lo que manda Bloque::props() desde el servidor
 *   valor / onChange    sus datos en extras.{clave}, que se envían al guardar
 *   errores             los errores de validación de extras.{clave}.*
 *   editable, muestras, resultado, reemplazarResultado(html),
 *   reemplazarMuestras(filas), tipoMuestra, desglose, celda
 */
export const BLOQUES = {
    aislamientos: { componente: AislamientoBacteriano, ubicacion: 'despues_de_las_muestras' },
    antibiograma: { componente: Antibiograma, ubicacion: 'despues_de_las_muestras' },
    aislamiento_viral: { componente: AislamientoViral, ubicacion: 'despues_de_las_muestras' },
    titulos_hi: { componente: TitulosHi, ubicacion: 'despues_de_las_muestras' },
    beta_agonistas: { componente: BetaAgonistas, ubicacion: 'despues_de_las_muestras' },
    eliminacion: { componente: Eliminacion, ubicacion: 'despues_de_las_muestras' },
    generador_brucella: { componente: GeneradorBrucella, ubicacion: 'antes_del_resultado' },
    generador_muestras: { componente: GeneradorMuestras, ubicacion: 'antes_del_resultado' },
    generador_serologia: { componente: GeneradorSerologia, ubicacion: 'antes_del_resultado' },
    generador_tuberculosis: { componente: GeneradorTuberculosis, ubicacion: 'antes_del_resultado' },
    observaciones: { componente: Observaciones, ubicacion: 'despues_del_resultado' },
    informacion_adicional: { componente: InformacionAdicional, ubicacion: 'despues_del_resultado' },
};
