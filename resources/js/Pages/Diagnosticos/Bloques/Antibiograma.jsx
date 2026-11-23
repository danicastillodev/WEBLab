import InputError from '@/Components/InputError';
import TablaFilas, { TituloBloque } from './_TablaFilas';

const COLUMNAS = [
    { campo: 'antibiotico', etiqueta: 'Antibiótico' },
    { campo: 'halo', etiqueta: 'Halo (mm)', tipo: 'numero', ancho: 'w-28' },
    {
        campo: 'interpretacion',
        etiqueta: 'Interpretación',
        tipo: 'select',
        ancho: 'w-40',
        opciones: [
            { value: 'S', label: 'Sensible' },
            { value: 'I', label: 'Intermedio' },
            { value: 'R', label: 'Resistente' },
        ],
    },
];

/** Antibiograma por Kirby-Bauer: microorganismo probado y halo por antibiótico. */
export default function Antibiograma({ valor, onChange, errores, editable, celda }) {
    return (
        <div className="mt-6">
            <TituloBloque>Antibiograma (Kirby-Bauer)</TituloBloque>
            <div className="mb-2 max-w-md">
                <label htmlFor="antibiograma_microorganismo" className="mb-1 block text-xs font-medium text-gray-600">Microorganismo</label>
                <input
                    id="antibiograma_microorganismo"
                    type="text"
                    maxLength={150}
                    value={valor.microorganismo ?? ''}
                    disabled={!editable}
                    onChange={(e) => onChange({ ...valor, microorganismo: e.target.value })}
                    className={celda}
                />
                <InputError message={errores.microorganismo} className="mt-1" />
            </div>
            <TablaFilas
                columnas={COLUMNAS}
                filas={valor.filas ?? []}
                onChange={(filas) => onChange({ ...valor, filas })}
                errores={errores}
                editable={editable}
                celda={celda}
                maximo={40}
                textoAgregar="Agregar antibiótico"
                textoVacio="Sin antibiograma."
            />
        </div>
    );
}
