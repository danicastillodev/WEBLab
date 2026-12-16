import Checkbox from '@/Components/Checkbox';
import FormErrorAlert from '@/Components/FormErrorAlert';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import EditorFormato from '@/Components/EditorFormato';
import { Link } from '@inertiajs/react';

export default function NormaForm({ data, setData, errors, processing, onSubmit, textoBoton }) {
    return (
        <form onSubmit={onSubmit} className="space-y-6">
            <FormErrorAlert errors={errors} />
            <div>
                <InputLabel htmlFor="nombre" value="Nombre" />
                <TextInput
                    id="nombre"
                    value={data.nombre}
                    onChange={(e) => setData('nombre', e.target.value)}
                    className="mt-1 block w-full"
                    autoFocus
                />
                <p className="mt-1 text-xs text-gray-500">Se guarda tal como se escribe (p. ej. «ema BRUCELLA OVIS»).</p>
                <InputError message={errors.nombre} className="mt-2" />
            </div>

            <div>
                <InputLabel htmlFor="descripcion" value="Descripción" />
                <EditorFormato
                    id="descripcion"
                    valor={data.descripcion}
                    onChange={(valor) => setData('descripcion', valor)}
                />
                <p className="mt-1 text-xs text-gray-500">
                    Se imprime en el reporte de resultados de los análisis que cumplen esta norma.
                </p>
                <InputError message={errors.descripcion} className="mt-2" />
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-700">
                <Checkbox checked={data.activo} onChange={(e) => setData('activo', e.target.checked)} />
                Activa
            </label>

            <div className="flex items-center gap-4">
                <PrimaryButton disabled={processing}>{textoBoton}</PrimaryButton>
                <Link href={route('normas.index')} className="text-sm text-gray-600 hover:text-gray-900">
                    Cancelar
                </Link>
            </div>
        </form>
    );
}
