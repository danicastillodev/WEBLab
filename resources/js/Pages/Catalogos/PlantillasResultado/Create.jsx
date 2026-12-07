import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import Formulario from './_Formulario';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        nombre: '', muestra_singular: '', muestra_plural: '', texto: '', repetir_muestra: true,
    });

    function submit(e) {
        e.preventDefault();
        post(route('plantillas-resultado.store'));
    }

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Nueva plantilla de resultado
                </h2>
            }
        >
            <Head title="Nueva plantilla de resultado" />

            <div className="py-12">
                <div className="mx-auto max-w-2xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white p-6 shadow-sm sm:rounded-lg">
                        <Formulario data={data} setData={setData} errors={errors} processing={processing} onSubmit={submit} boton="Crear" />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
