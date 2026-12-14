import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import FormErrorAlert from '@/Components/FormErrorAlert';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Edit({ area, perfiles, usuarios }) {
    const { data, setData, patch, processing, errors } = useForm({
        nombre: area.nombre,
        perfil_diagnostico: area.perfil_diagnostico,
        analista_responsable_id: area.analista_responsable_id ?? '',
    });

    function submit(e) {
        e.preventDefault();
        patch(route('areas.update', area.id));
    }

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Editar área
                </h2>
            }
        >
            <Head title="Editar área" />

            <div className="py-12">
                <div className="mx-auto max-w-2xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white p-6 shadow-sm sm:rounded-lg">
                        <form onSubmit={submit} className="space-y-6">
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
                                <InputError message={errors.nombre} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="perfil_diagnostico" value="Perfil de captura de diagnóstico" />
                                <select
                                    id="perfil_diagnostico"
                                    value={data.perfil_diagnostico}
                                    onChange={(e) => setData('perfil_diagnostico', e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-brand focus:ring-brand"
                                >
                                    {perfiles.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                                </select>
                                <p className="mt-1 text-xs text-gray-500">
                                    Agrega a la captura de diagnóstico las particularidades del área.
                                </p>
                                <InputError message={errors.perfil_diagnostico} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="analista_responsable_id" value="Analista responsable" />
                                <select
                                    id="analista_responsable_id"
                                    value={data.analista_responsable_id}
                                    onChange={(e) => setData('analista_responsable_id', e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-brand focus:ring-brand"
                                >
                                    <option value="">Sin asignar</option>
                                    {usuarios.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                                </select>
                                <p className="mt-1 text-xs text-gray-500">
                                    Firma los resultados emitidos en esta área cuando el análisis no tiene analista asignado.
                                </p>
                                <InputError message={errors.analista_responsable_id} className="mt-2" />
                            </div>

                            <div className="flex items-center gap-4">
                                <PrimaryButton disabled={processing}>Guardar</PrimaryButton>
                                <Link href={route('areas.index')} className="text-sm text-gray-600 hover:text-gray-900">
                                    Cancelar
                                </Link>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
