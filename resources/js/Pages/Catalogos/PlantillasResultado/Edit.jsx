import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import Formulario from './_Formulario';

export default function Edit({ plantilla }) {
    const { data, setData, patch, processing, errors } = useForm({
        nombre: plantilla.nombre,
        muestra_singular: plantilla.muestra_singular,
        muestra_plural: plantilla.muestra_plural,
        texto: plantilla.texto,
        repetir_muestra: plantilla.repetir_muestra,
    });

    function submit(e) {
        e.preventDefault();
        patch(route('plantillas-resultado.update', plantilla.id));
    }

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Editar plantilla de resultado
                </h2>
            }
        >
            <Head title="Editar plantilla de resultado" />

            <div className="py-12">
                <div className="mx-auto max-w-2xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white p-6 shadow-sm sm:rounded-lg">
                        <Formulario data={data} setData={setData} errors={errors} processing={processing} onSubmit={submit} boton="Guardar" />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
