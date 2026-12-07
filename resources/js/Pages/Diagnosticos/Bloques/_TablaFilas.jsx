import InputError from '@/Components/InputError';

const th = 'px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500';

/**
 * Tabla editable de filas para los bloques que capturan una lista
 * (antibióticos, títulos, concentraciones...). Cada columna es
 * { campo, etiqueta, tipo: 'texto' | 'numero' | 'select', opciones, ancho, paso }.
 * Los errores llegan como filas.N.campo y se muestra el primero.
 */
export default function TablaFilas({ columnas, filas, onChange, errores, editable, celda, maximo, textoAgregar = 'Agregar fila', textoVacio = 'Sin filas capturadas.' }) {
    const filaVacia = () => Object.fromEntries(columnas.map((c) => [c.campo, '']));

    const cambiar = (i, campo, valor) => onChange(filas.map((f, j) => (j === i ? { ...f, [campo]: valor } : f)));
    const quitar = (i) => onChange(filas.filter((_, j) => j !== i));

    const errorFila = Object.entries(errores).find(([k]) => k.startsWith('filas.'));

    function control(c, f, i) {
        const valor = f[c.campo] ?? '';
        if (c.tipo === 'select') {
            return (
                <select value={valor} disabled={!editable} onChange={(e) => cambiar(i, c.campo, e.target.value)} className={celda}>
                    <option value="">—</option>
                    {c.opciones.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
            );
        }
        return (
            <input
                type={c.tipo === 'numero' ? 'number' : 'text'}
                step={c.paso}
                min={c.tipo === 'numero' ? 0 : undefined}
                value={valor}
                disabled={!editable}
                onChange={(e) => cambiar(i, c.campo, e.target.value)}
                className={celda}
            />
        );
    }

    return (
        <div>
            <table className="min-w-full divide-y divide-gray-200 rounded-md border border-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        {columnas.map((c) => <th key={c.campo} className={`${th} ${c.ancho ?? ''}`}>{c.etiqueta}</th>)}
                        {editable && <th className="w-10" />}
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {filas.length === 0 && (
                        <tr>
                            <td colSpan={columnas.length + 1} className="px-3 py-3 text-center text-sm text-gray-500">{textoVacio}</td>
                        </tr>
                    )}
                    {filas.map((f, i) => (
                        <tr key={i}>
                            {columnas.map((c) => <td key={c.campo} className="px-3 py-2">{control(c, f, i)}</td>)}
                            {editable && (
                                <td className="px-2 py-2 text-right">
                                    <button type="button" onClick={() => quitar(i)} className="text-red-600 hover:text-red-900" title="Quitar">✕</button>
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
            {editable && (
                <button
                    type="button"
                    onClick={() => onChange([...filas, filaVacia()])}
                    disabled={maximo !== undefined && filas.length >= maximo}
                    className="mt-2 rounded-md border border-gray-300 px-3 py-1 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                >
                    {textoAgregar}
                </button>
            )}
            {errorFila && (
                <InputError message={`Fila ${Number(errorFila[0].split('.')[1]) + 1}: ${errorFila[1]}`} className="mt-1" />
            )}
        </div>
    );
}

/** Encabezado de sección de un bloque, con el mismo estilo que el resto de la captura. */
export function TituloBloque({ children, htmlFor }) {
    const clase = 'mb-1 block text-xs font-medium uppercase tracking-wider text-gray-500';
    return htmlFor ? <label htmlFor={htmlFor} className={clase}>{children}</label> : <p className={clase}>{children}</p>;
}
