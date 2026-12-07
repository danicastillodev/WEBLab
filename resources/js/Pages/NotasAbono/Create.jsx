import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ComboboxSelect from '@/Components/ComboboxSelect';
import DatePickerInput from '@/Components/DatePickerInput';
import FormErrorAlert from '@/Components/FormErrorAlert';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';
import { useMemo } from 'react';
import { formatDomicilio } from '@/Pages/Catalogos/Clientes/Partials/ClienteForm';

const selectClass = 'mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500';
const CONCEPTO_VACIO = { descripcion: '', importe: '' };

function dinero(valor) {
    return `$${Number(valor || 0).toFixed(2)}`;
}

export default function Create({
    clientes,
    conceptos_opciones: conceptosOpciones,
    tipos_pago: tiposPago,
    iva_porcentaje: ivaPorcentaje,
    fecha_hoy: fechaHoy,
}) {
    const { data, setData, post, processing, errors } = useForm({
        fecha: fechaHoy,
        cliente_id: '',
        concepto: conceptosOpciones[0] ?? '',
        tipo_pago: tiposPago[0] ?? '',
        observaciones: '',
        // Como en el sistema anterior, cada concepto es una línea de texto
        // libre; las líneas sin importe sólo describen facturas, casos o la
        // referencia del pago.
        conceptos: [{ ...CONCEPTO_VACIO }],
    });

    const clienteSel = clientes.find((c) => String(c.id) === String(data.cliente_id));
    const opcionesCliente = useMemo(
        () => clientes.map((c) => ({ value: c.id, label: c.rfc ? `${c.nombre} — ${c.rfc}` : c.nombre })),
        [clientes],
    );

    function cambiarConcepto(index, campo, valor) {
        setData('conceptos', data.conceptos.map((c, i) => (i === index ? { ...c, [campo]: valor } : c)));
    }

    function agregarConcepto() {
        setData('conceptos', [...data.conceptos, { ...CONCEPTO_VACIO }]);
    }

    function quitarConcepto(index) {
        const restantes = data.conceptos.filter((_, i) => i !== index);
        setData('conceptos', restantes.length > 0 ? restantes : [{ ...CONCEPTO_VACIO }]);
    }

    // Vista previa: el servidor recalcula los totales con el IVA vigente.
    const subtotal = data.conceptos.reduce((acc, c) => acc + Number(c.importe || 0), 0);
    const ivaMonto = subtotal * (Number(ivaPorcentaje) / 100);
    const total = subtotal + ivaMonto;

    function submit(e) {
        e.preventDefault();
        post(route('notas-abono.store'));
    }

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Nueva nota de abono</h2>}
        >
            <Head title="Nueva nota de abono" />

            <div className="py-12">
                <div className="mx-auto max-w-4xl space-y-6 sm:px-6 lg:px-8">
                    <form onSubmit={submit} className="space-y-6">
                        <FormErrorAlert errors={errors} />

                        {/* ── Datos del cliente ── */}
                        <div className="overflow-hidden bg-white p-6 shadow-sm sm:rounded-lg">
                            <h3 className="mb-4 border-b border-gray-200 pb-2 text-base font-semibold text-gray-800">
                                Datos del cliente
                            </h3>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="sm:col-span-2">
                                    <div className="flex items-center justify-between">
                                        <InputLabel value="Cliente" required />
                                        <Link href={route('clientes.create')} className="text-xs font-medium text-brand hover:text-brand-hover">
                                            Nuevo cliente
                                        </Link>
                                    </div>
                                    <ComboboxSelect
                                        id="cliente_id"
                                        value={data.cliente_id}
                                        onChange={(id) => setData('cliente_id', id)}
                                        options={opcionesCliente}
                                        placeholder="Escribe para buscar un cliente (nombre o RFC)"
                                    />
                                    <InputError message={errors.cliente_id} className="mt-2" />
                                </div>
                                <div className="sm:col-span-2">
                                    <InputLabel value="Dirección" />
                                    <TextInput value={formatDomicilio(clienteSel)} readOnly className="mt-1 block w-full bg-gray-100" />
                                </div>
                                <div>
                                    <InputLabel value="Teléfono" />
                                    <TextInput value={clienteSel?.telefono ?? ''} readOnly className="mt-1 block w-full bg-gray-100" />
                                </div>
                                <div>
                                    <InputLabel value="RFC" />
                                    <TextInput value={clienteSel?.rfc ?? ''} readOnly className="mt-1 block w-full bg-gray-100" />
                                </div>
                            </div>
                        </div>

                        {/* ── Datos de la nota ── */}
                        <div className="overflow-hidden bg-white p-6 shadow-sm sm:rounded-lg">
                            <h3 className="mb-4 border-b border-gray-200 pb-2 text-base font-semibold text-gray-800">
                                Datos de la nota
                            </h3>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <div>
                                    <InputLabel htmlFor="fecha" value="Fecha" required />
                                    <DatePickerInput
                                        id="fecha"
                                        value={data.fecha}
                                        onChange={(v) => setData('fecha', v)}
                                        className="mt-1 w-full"
                                    />
                                    <InputError message={errors.fecha} className="mt-2" />
                                </div>
                                <div>
                                    <InputLabel value="Concepto" required />
                                    <select value={data.concepto} onChange={(e) => setData('concepto', e.target.value)} className={selectClass}>
                                        {conceptosOpciones.map((c) => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                    <InputError message={errors.concepto} className="mt-2" />
                                </div>
                                <div>
                                    <InputLabel value="Tipo de pago" required />
                                    <select value={data.tipo_pago} onChange={(e) => setData('tipo_pago', e.target.value)} className={selectClass}>
                                        {tiposPago.map((t) => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                    <InputError message={errors.tipo_pago} className="mt-2" />
                                </div>
                            </div>
                        </div>

                        {/* ── Detalles de conceptos ── */}
                        <div className="overflow-hidden bg-white p-6 shadow-sm sm:rounded-lg">
                            <div className="mb-4 flex items-center justify-between border-b border-gray-200 pb-2">
                                <h3 className="text-base font-semibold text-gray-800">Detalles de conceptos</h3>
                                <button
                                    type="button"
                                    onClick={agregarConcepto}
                                    className="text-sm font-medium text-brand hover:text-brand-hover"
                                >
                                    + Agregar concepto
                                </button>
                            </div>
                            <p className="mb-3 text-xs text-gray-500">
                                Puedes agregar líneas sin importe para anotar las notas de pago, casos o la referencia del pago que ampara el abono.
                            </p>
                            <InputError message={errors.conceptos} className="mb-3" />

                            <table className="min-w-full divide-y divide-gray-200 text-sm">
                                <thead>
                                    <tr className="text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                                        <th className="py-2 pr-2">Descripción</th>
                                        <th className="w-36 py-2 pr-2">Importe</th>
                                        <th className="w-8 py-2"><span className="sr-only">Quitar</span></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {data.conceptos.map((concepto, index) => (
                                        <tr key={index}>
                                            <td className="py-2 pr-2 align-top">
                                                <input
                                                    type="text"
                                                    value={concepto.descripcion}
                                                    onChange={(e) => cambiarConcepto(index, 'descripcion', e.target.value)}
                                                    maxLength={1000}
                                                    placeholder="Ej. NOTAS DE PAGO: 33764, 33810."
                                                    className="block w-full rounded-md border border-gray-300 px-2 py-1 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                                                />
                                                <InputError message={errors[`conceptos.${index}.descripcion`]} className="mt-1" />
                                            </td>
                                            <td className="py-2 pr-2 align-top">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    value={concepto.importe}
                                                    onChange={(e) => cambiarConcepto(index, 'importe', e.target.value)}
                                                    placeholder="0.00"
                                                    className="block w-full rounded-md border border-gray-300 px-2 py-1 text-right text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                                                />
                                                <InputError message={errors[`conceptos.${index}.importe`]} className="mt-1" />
                                            </td>
                                            <td className="py-2 text-right align-top">
                                                <button
                                                    type="button"
                                                    onClick={() => quitarConcepto(index)}
                                                    className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-red-600"
                                                    title="Quitar concepto"
                                                >
                                                    ✕
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            <div className="mt-6 flex justify-end">
                                <div className="w-full max-w-xs space-y-1 text-sm">
                                    <div className="flex justify-between text-gray-600">
                                        <span>Sub-Total</span>
                                        <span>{dinero(subtotal)}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-600">
                                        <span>I.V.A. ({Number(ivaPorcentaje)}%)</span>
                                        <span>{dinero(ivaMonto)}</span>
                                    </div>
                                    <div className="flex justify-between border-t border-gray-200 pt-1 text-base font-semibold text-gray-800">
                                        <span>Total</span>
                                        <span>{dinero(total)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="overflow-hidden bg-white p-6 shadow-sm sm:rounded-lg">
                            <InputLabel value="Observaciones" />
                            <textarea
                                value={data.observaciones}
                                onChange={(e) => setData('observaciones', e.target.value)}
                                rows={3}
                                maxLength={1000}
                                placeholder="Opcional"
                                className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            />
                            <InputError message={errors.observaciones} className="mt-2" />
                        </div>

                        <div className="flex items-center gap-4">
                            <PrimaryButton disabled={processing}>Guardar nota de abono</PrimaryButton>
                            <Link href={route('notas-abono.index')} className="text-sm text-gray-600 hover:text-gray-900">Cancelar</Link>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
