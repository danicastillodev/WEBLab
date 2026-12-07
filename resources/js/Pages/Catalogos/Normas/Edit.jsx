import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import NormaForm from './Partials/NormaForm';

export default function Edit({ norma }) {
    const { data, setData, patch, processing, errors } = useForm({
        nombre: norma.nombre,
        descripcion: norma.descripcion ?? '',
        activo: norma.activo,
    });

    function submit(e) {
        e.preventDefault();
        patch(route('normas.update', norma.id));
    }

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Editar norma</h2>}
        >
            <Head title="Editar norma" />

            <div className="py-12">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    {norma.servicios_count > 0 && (
                        <div className="mb-4 rounded-md bg-blue-50 px-4 py-3 text-sm text-blue-700">
                            Esta norma está asignada a {norma.servicios_count} análisis; los cambios se reflejan en sus reportes.
                        </div>
                    )}
                    <div className="overflow-hidden bg-white p-6 shadow-sm sm:rounded-lg">
                        <NormaForm
                            data={data}
                            setData={setData}
                            errors={errors}
                            processing={processing}
                            onSubmit={submit}
                            textoBoton="Guardar"
                        />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
