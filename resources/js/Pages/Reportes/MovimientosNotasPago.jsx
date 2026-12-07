import ComboboxSelect from '@/Components/ComboboxSelect';
import DatePickerInput from '@/Components/DatePickerInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useMemo, useState } from 'react';

const MESES = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const inputClass = 'w-full rounded-md border-gray-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500';

const dosDigitos = (n) => String(n).padStart(2, '0');

function hoy() {
    const d = new Date();
    return `${d.getFullYear()}/${dosDigitos(d.getMonth() + 1)}/${dosDigitos(d.getDate())}`;
}

/** Primer y último día del mes (1-12) en formato aaaa/mm/dd. */
function rangoDelMes(mes, anio) {
    const ultimo = new Date(anio, mes, 0).getDate();
    return [`${anio}/${dosDigitos(mes)}/01`, `${anio}/${dosDigitos(mes)}/${dosDigitos(ultimo)}`];
}

export default function MovimientosNotasPago({ clientes, especies, conceptos }) {
    const [form, setForm] = useState({
        fecha_desde: hoy(),
        fecha_hasta: hoy(),
        mes: '',
        anio: new Date().getFullYear(),
        tipo: 'todos',
        cliente_id: '',
        concepto: '',
        especie_id: '',
    });
    const [error, setError] = useState('');

    const setCampo = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));

    // Elegir mes y año llena el rango de fechas con ese mes completo.
    const elegirMes = (mes, anio) => {
        setForm((f) => {
            const siguiente = { ...f, mes, anio };
            if (mes && anio) {
                [siguiente.fecha_desde, siguiente.fecha_hasta] = rangoDelMes(Number(mes), Number(anio));
            }
            return siguiente;
        });
    };

    // Los conceptos dependen del tipo de documento.
    const opcionesConcepto = useMemo(() => {
        const lista = form.tipo === 'notas_pago'
            ? conceptos.notas_pago
            : form.tipo === 'notas_abono'
                ? conceptos.notas_abono
                : [...conceptos.notas_pago, ...conceptos.notas_abono];
        return [...new Set(lista)];
    }, [form.tipo, conceptos]);

    const opcionesCliente = useMemo(
        () => clientes.map((c) => ({ value: c.id, label: c.rfc ? `${c.nombre} (${c.rfc})` : c.nombre })),
        [clientes],
    );

    const crearReporte = (e) => {
        e.preventDefault();
        if (!form.fecha_desde || !form.fecha_hasta) {
            setError('Indica el rango de fechas.');
            return;
        }
        if (form.fecha_desde > form.fecha_hasta) {
            setError('La fecha inicial no puede ser posterior a la final.');
            return;
        }
        setError('');

        const { mes, anio, ...params } = form;
        router.get(
            route('reportes.movimientos-notas-pago.reporte'),
            Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '')),
        );
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Movimientos de notas de pago</h2>}
        >
            <Head title="Movimientos de notas de pago" />

            <div className="py-8">
                <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
                    <form onSubmit={crearReporte} className="divide-y divide-gray-200 rounded-lg bg-white shadow-sm">
                        <fieldset className="p-5">
                            <legend className="sr-only">Rango de fechas</legend>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="fecha_desde" className="mb-1 block text-xs font-medium text-gray-600">Del</label>
                                    <DatePickerInput
                                        id="fecha_desde"
                                        value={form.fecha_desde}
                                        onChange={(v) => setForm((f) => ({ ...f, fecha_desde: v, mes: '' }))}
                                        className="w-full px-3 py-1.5 text-sm"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="fecha_hasta" className="mb-1 block text-xs font-medium text-gray-600">Al</label>
                                    <DatePickerInput
                                        id="fecha_hasta"
                                        value={form.fecha_hasta}
                                        onChange={(v) => setForm((f) => ({ ...f, fecha_hasta: v, mes: '' }))}
                                        className="w-full px-3 py-1.5 text-sm"
                                    />
                                </div>
                            </div>
                        </fieldset>

                        <fieldset className="p-5">
                            <legend className="sr-only">Mes completo</legend>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="mes" className="mb-1 block text-xs font-medium text-gray-600">Mes</label>
                                    <select
                                        id="mes"
                                        value={form.mes}
                                        onChange={(e) => elegirMes(e.target.value, form.anio)}
                                        className={inputClass}
                                    >
                                        <option value="" />
                                        {MESES.map((nombre, i) => (
                                            <option key={nombre} value={i + 1}>{nombre}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="anio" className="mb-1 block text-xs font-medium text-gray-600">Año</label>
                                    <input
                                        id="anio"
                                        type="number"
                                        min="2000"
                                        max="2100"
                                        value={form.anio}
                                        onChange={(e) => elegirMes(form.mes, e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                            <p className="mt-2 text-xs text-gray-500">Al elegir un mes, el reporte abarca ese mes completo.</p>
                        </fieldset>

                        <fieldset className="space-y-3 p-5">
                            <legend className="sr-only">Filtros</legend>
                            <div>
                                <label htmlFor="tipo" className="mb-1 block text-xs font-medium text-gray-600">Tipos de documento</label>
                                <select
                                    id="tipo"
                                    value={form.tipo}
                                    onChange={(e) => setForm((f) => ({ ...f, tipo: e.target.value, concepto: '' }))}
                                    className={inputClass}
                                >
                                    <option value="todos">Todos</option>
                                    <option value="notas_pago">Notas de pago</option>
                                    <option value="notas_abono">Notas de abono</option>
                                </select>
                            </div>
                            <div>
                                <label htmlFor="cliente_id" className="block text-xs font-medium text-gray-600">Cliente</label>
                                <ComboboxSelect
                                    id="cliente_id"
                                    value={form.cliente_id}
                                    onChange={(v) => setCampo('cliente_id', v)}
                                    options={opcionesCliente}
                                    placeholder="Todos los clientes"
                                    className="text-sm"
                                />
                            </div>
                            <div>
                                <label htmlFor="concepto" className="mb-1 block text-xs font-medium text-gray-600">Concepto</label>
                                <select
                                    id="concepto"
                                    value={form.concepto}
                                    onChange={(e) => setCampo('concepto', e.target.value)}
                                    className={inputClass}
                                >
                                    <option value="">Todos</option>
                                    {opcionesConcepto.map((c) => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="especie_id" className="mb-1 block text-xs font-medium text-gray-600">Especie</label>
                                <select
                                    id="especie_id"
                                    value={form.especie_id}
                                    onChange={(e) => setCampo('especie_id', e.target.value)}
                                    className={inputClass}
                                >
                                    <option value="">Todas</option>
                                    {especies.map((e) => (
                                        <option key={e.id} value={e.id}>{e.nombre}</option>
                                    ))}
                                </select>
                                {form.especie_id && form.tipo !== 'notas_pago' && (
                                    <p className="mt-1 text-xs text-gray-500">
                                        Las notas de abono no tienen especie: al filtrar por una, sólo aparecen notas de pago.
                                    </p>
                                )}
                            </div>
                        </fieldset>

                        <div className="flex items-center justify-end gap-3 p-5">
                            {error && <p className="mr-auto text-sm text-red-600">{error}</p>}
                            {form.cliente_id && (
                                <button
                                    type="button"
                                    onClick={() => setCampo('cliente_id', '')}
                                    className="text-sm text-gray-600 hover:text-gray-900"
                                >
                                    Quitar cliente
                                </button>
                            )}
                            <button
                                type="submit"
                                className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover"
                            >
                                Crear reporte
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
