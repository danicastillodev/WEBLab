import InputError from '@/Components/InputError';
import { ArrowDownTrayIcon, EyeIcon, PaperClipIcon } from '@heroicons/react/24/outline';
import { router } from '@inertiajs/react';
import { useRef, useState } from 'react';

/** 2048000 → "2.0 MB". */
function formatTamano(bytes) {
    if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

const PREFIJO = 'extras.informacion_adicional.';

/**
 * Archivos de apoyo del diagnóstico. Los ya guardados vienen en
 * props.archivos; valor.conservar son los que siguen y valor.nuevos los que se
 * subirán al guardar.
 *
 * Mientras el diagnóstico se puede modificar, los archivos se guardan con él.
 * Si ya no (ej. emitido sin permiso de modificar emitidos) pero el usuario
 * puede cambiar los archivos, se guardan solos con su propio botón.
 */
export default function InformacionAdicional({ props, valor, onChange, errores, editable, permisos }) {
    const input = useRef(null);
    const [guardando, setGuardando] = useState(false);
    const [erroresPropios, setErroresPropios] = useState({});

    const soloArchivos = !editable && permisos?.archivos;
    const modificable = editable || soloArchivos;

    const conservar = valor.conservar ?? [];
    const nuevos = valor.nuevos ?? [];
    const guardados = props.archivos.filter((a) => conservar.includes(a.id));
    const lleno = nuevos.length >= props.maximoArchivos;
    const hayCambios = nuevos.length > 0 || guardados.length !== props.archivos.length;
    const todosLosErrores = { ...errores, ...erroresPropios };

    // Archivos que se rechazaron al elegirlos por pasar del tamaño máximo.
    const [rechazados, setRechazados] = useState([]);
    const maximoMb = props.maximoKb / 1024;

    function agregar(e) {
        const mensajes = [];
        const aceptados = [];
        // Lo que ya va en el guardado, contra el post_max_size del servidor
        // (con medio MB de holgura para el resto del formulario).
        let total = nuevos.reduce((suma, a) => suma + a.size, 0);
        const maximoEnvio = props.maximoEnvioKb > 0 ? (props.maximoEnvioKb - 512) * 1024 : Infinity;

        for (const archivo of Array.from(e.target.files ?? [])) {
            if (archivo.size > props.maximoKb * 1024) {
                mensajes.push(`«${archivo.name}» pesa ${formatTamano(archivo.size)}; el máximo es ${maximoMb} MB por archivo.`);
            } else if (total + archivo.size > maximoEnvio) {
                mensajes.push(`«${archivo.name}»: los archivos juntos pasan de lo que se puede subir en un solo guardado. Guarda y agrégalo después.`);
            } else {
                aceptados.push(archivo);
                total += archivo.size;
            }
        }

        setRechazados(mensajes);
        onChange({ ...valor, conservar, nuevos: [...nuevos, ...aceptados].slice(0, props.maximoArchivos) });
        // Para poder volver a elegir el mismo archivo después de quitarlo.
        e.target.value = '';
    }

    const quitarGuardado = (id) => onChange({ ...valor, conservar: conservar.filter((c) => c !== id), nuevos });
    const quitarNuevo = (i) => onChange({ ...valor, conservar, nuevos: nuevos.filter((_, j) => j !== i) });

    function guardarArchivos() {
        if (guardados.length < props.archivos.length && !confirm('Los archivos quitados se borrarán. ¿Continuar?')) return;

        router.post(props.urlGuardar, { extras: { informacion_adicional: { conservar, nuevos } } }, {
            forceFormData: true,
            preserveScroll: true,
            // Con éxito la captura se vuelve a montar con los archivos ya guardados.
            preserveState: 'errors',
            onStart: () => setGuardando(true),
            onFinish: () => setGuardando(false),
            onError: (errs) => setErroresPropios(Object.fromEntries(Object.entries(errs)
                .filter(([k]) => k.startsWith(PREFIJO))
                .map(([k, v]) => [k.slice(PREFIJO.length), v]))),
        });
    }

    // El primer error de algún archivo nuevo (extras.informacion_adicional.nuevos.N).
    const errorNuevo = Object.entries(todosLosErrores).find(([k]) => k.startsWith('nuevos.'));

    return (
        <div className="mt-6">
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">Información adicional</p>

            {guardados.length === 0 && nuevos.length === 0 && (
                <p className="text-sm text-gray-500">Sin archivos.</p>
            )}

            {(guardados.length > 0 || nuevos.length > 0) && (
                <ul className="divide-y divide-gray-100 rounded-md border border-gray-200">
                    {guardados.map((a) => (
                        <li key={a.id} className="flex items-center gap-2 px-3 py-2 text-sm">
                            <PaperClipIcon className="h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
                            <a href={a.url} target="_blank" rel="noopener" className="truncate text-brand hover:underline" title="Ver">{a.nombre}</a>
                            <span className="shrink-0 text-xs text-gray-500">{formatTamano(a.tamano)}</span>
                            <a href={a.url} target="_blank" rel="noopener" className="ml-auto text-gray-500 hover:text-gray-700" title="Ver" aria-label={`Ver ${a.nombre}`}>
                                <EyeIcon className="h-4 w-4" aria-hidden="true" />
                            </a>
                            <a href={`${a.url}?descargar=1`} className="text-gray-500 hover:text-gray-700" title="Descargar" aria-label={`Descargar ${a.nombre}`}>
                                <ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />
                            </a>
                            {modificable && (
                                <button type="button" onClick={() => quitarGuardado(a.id)} className="text-red-600 hover:text-red-900" title="Quitar">✕</button>
                            )}
                        </li>
                    ))}
                    {nuevos.map((archivo, i) => (
                        <li key={`nuevo-${i}`} className="flex items-center gap-2 px-3 py-2 text-sm">
                            <PaperClipIcon className="h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
                            <span className="truncate text-gray-900">{archivo.name}</span>
                            <span className="shrink-0 text-xs text-gray-500">{formatTamano(archivo.size)}</span>
                            <span className="ml-auto shrink-0 rounded bg-amber-50 px-1.5 py-0.5 text-xs text-amber-700">Sin guardar</span>
                            <button type="button" onClick={() => quitarNuevo(i)} className="text-red-600 hover:text-red-900" title="Quitar">✕</button>
                        </li>
                    ))}
                </ul>
            )}

            {modificable && (
                <div className="mt-2 flex flex-wrap items-center gap-3">
                    <input
                        ref={input}
                        type="file"
                        multiple
                        accept={props.extensiones.map((e) => `.${e}`).join(',')}
                        onChange={agregar}
                        className="hidden"
                    />
                    <button
                        type="button"
                        onClick={() => input.current?.click()}
                        disabled={lleno}
                        className="rounded-md border border-gray-300 px-3 py-1 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                    >
                        Agregar archivos
                    </button>
                    {soloArchivos && (
                        <button
                            type="button"
                            onClick={guardarArchivos}
                            disabled={!hayCambios || guardando}
                            className="rounded-md bg-brand px-3 py-1 text-sm text-white hover:bg-brand-hover disabled:opacity-40"
                        >
                            Guardar archivos
                        </button>
                    )}
                    <span className="text-xs text-gray-500">
                        {props.extensiones.join(', ').toUpperCase()} · hasta {maximoMb} MB cada uno
                    </span>
                </div>
            )}

            {rechazados.length > 0 && (
                <div role="alert" className="mt-2 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                    <p className="font-medium">{rechazados.length === 1 ? 'No se agregó el archivo:' : `No se agregaron ${rechazados.length} archivos:`}</p>
                    <ul className="mt-1 list-disc pl-5">
                        {rechazados.map((mensaje) => <li key={mensaje}>{mensaje}</li>)}
                    </ul>
                </div>
            )}

            <InputError message={todosLosErrores.nuevos} className="mt-1" />
            {errorNuevo && <InputError message={errorNuevo[1]} className="mt-1" />}
        </div>
    );
}
