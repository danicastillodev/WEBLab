const ETIQUETAS_RESULTADO = { negativo: 'Negativo', positivo: 'Positivo', sospechoso: 'Sospechoso' };

/** Muestras capturadas y texto del resultado de un diagnóstico guardado o emitido. */
export default function ResumenDiagnostico({ diagnostico }) {
    const filas = diagnostico.muestras ?? [];

    return (
        <div className="mt-4 space-y-3 border-t border-gray-200 pt-3">
            {filas.length > 0 && (
                <div className="overflow-x-auto rounded-md border border-gray-200 bg-white">
                    <table className="min-w-full divide-y divide-gray-200 text-sm">
                        <thead className="bg-gray-50">
                            <tr>
                                {['Cantidad', 'Tipo', 'Resultado'].map((t) => (
                                    <th key={t} className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">{t}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filas.map((f) => (
                                <tr key={f.id}>
                                    <td className="px-3 py-2 text-gray-900">{f.cantidad}</td>
                                    <td className="px-3 py-2 text-gray-900">{f.identificacion}</td>
                                    <td className="px-3 py-2 text-gray-900">{ETIQUETAS_RESULTADO[f.resultado] ?? f.resultado ?? '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {diagnostico.resultado && (
                <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-500">Resultado</p>
                    <div
                        className="mt-1 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
                        // Se limpia en el servidor al guardar (DiagnosticosController).
                        dangerouslySetInnerHTML={{ __html: diagnostico.resultado }}
                    />
                </div>
            )}
            {diagnostico.extras?.observaciones?.texto && (
                <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-500">Observaciones</p>
                    <p className="mt-1 whitespace-pre-line rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900">
                        {diagnostico.extras.observaciones.texto}
                    </p>
                </div>
            )}
            {diagnostico.creado_por && (
                <p className="text-xs text-gray-500">Capturó: {diagnostico.creado_por.name}</p>
            )}
        </div>
    );
}
