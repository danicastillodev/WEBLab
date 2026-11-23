import FormErrorAlert from '@/Components/FormErrorAlert';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Link } from '@inertiajs/react';
import { textoDePlantilla } from '../../Diagnosticos/_plantillas';

/** Grupos de ejemplo para la vista previa de la plantilla. */
const EJEMPLO = [
    { resultado: 'negativo', cantidad: 3 },
    { resultado: 'positivo', cantidad: 1 },
];

export default function Formulario({ data, setData, errors, processing, onSubmit, boton }) {
    const vistaPrevia = data.muestra_singular && data.muestra_plural && data.texto
        ? textoDePlantilla(data, EJEMPLO)
        : '';

    return (
        <form onSubmit={onSubmit} className="space-y-6">
            <FormErrorAlert errors={errors} />
            <div>
                <InputLabel htmlFor="nombre" value="Nombre" />
                <TextInput id="nombre" value={data.nombre} onChange={(e) => setData('nombre', e.target.value)} className="mt-1 block w-full" autoFocus />
                <InputError message={errors.nombre} className="mt-2" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <InputLabel htmlFor="muestra_singular" value="Muestra (una)" />
                    <TextInput id="muestra_singular" value={data.muestra_singular} placeholder="SUERO SANGUINEO"
                        onChange={(e) => setData('muestra_singular', e.target.value)} className="mt-1 block w-full" />
                    <InputError message={errors.muestra_singular} className="mt-2" />
                </div>
                <div>
                    <InputLabel htmlFor="muestra_plural" value="Muestras (varias)" />
                    <TextInput id="muestra_plural" value={data.muestra_plural} placeholder="SUEROS SANGUINEOS"
                        onChange={(e) => setData('muestra_plural', e.target.value)} className="mt-1 block w-full" />
                    <InputError message={errors.muestra_plural} className="mt-2" />
                </div>
            </div>
            <div>
                <InputLabel htmlFor="texto" value="Texto después del resultado" />
                <textarea id="texto" rows={3} maxLength={500} value={data.texto}
                    placeholder="A ANTICUERPOS CONTRA LA ENFERMEDAD DE OJO AZUL POR LA TECNICA DE INHIBICIÓN DE LA HEMOAGLUTINACIÓN"
                    onChange={(e) => setData('texto', e.target.value)}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-brand focus:ring-brand" />
                <InputError message={errors.texto} className="mt-2" />
            </div>
            <label className="flex items-start gap-2 text-sm text-gray-700">
                <input type="checkbox" checked={data.repetir_muestra} onChange={(e) => setData('repetir_muestra', e.target.checked)}
                    className="mt-0.5 rounded border-gray-300 text-brand focus:ring-brand" />
                <span>
                    Repetir la muestra en cada resultado
                    <span className="block text-xs text-gray-500">
                        Sin marcar: "4 MUESTRAS DE FLUIDOS ORALES POSITIVOS Y 3 NEGATIVOS".
                    </span>
                </span>
            </label>

            {vistaPrevia && (
                <div className="rounded-md bg-gray-50 px-3 py-2">
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-500">Vista previa</p>
                    <p className="mt-1 text-sm text-gray-800">{vistaPrevia}</p>
                </div>
            )}

            <div className="flex items-center gap-4">
                <PrimaryButton disabled={processing}>{boton}</PrimaryButton>
                <Link href={route('plantillas-resultado.index')} className="text-sm text-gray-600 hover:text-gray-900">Cancelar</Link>
            </div>
        </form>
    );
}
