import { router, usePage } from '@inertiajs/react';

/**
 * Permisos del usuario sobre un módulo (ver config/modulos.php).
 */
export function usePermisos(modulo) {
    const permisos = usePage().props.auth?.permisos?.[modulo] ?? {};

    return {
        ver: !!permisos.ver,
        crear: !!permisos.crear,
        editar: !!permisos.editar,
        eliminar: !!permisos.eliminar,
    };
}

/**
 * Props para una fila de listado que lleva a la pantalla "Ver" al darle clic.
 * Los botones y enlaces dentro de la fila no disparan la navegación.
 */
export function filaVer(href) {
    return {
        onClick: (e) => {
            if (e.target.closest('a, button, input, select, textarea, label')) return;
            // No navega si el usuario sólo estaba seleccionando texto.
            if (window.getSelection()?.toString()) return;
            router.visit(href);
        },
        className: 'cursor-pointer transition-colors hover:bg-indigo-50/60',
    };
}

/**
 * Pide confirmación y elimina. Si el registro tiene asociaciones, avisa y no
 * envía nada (el servidor también lo valida).
 */
export function confirmarEliminar({ href, descripcion, bloqueos = [], opciones = {} }) {
    if (bloqueos.length > 0) {
        alert(`No se puede eliminar ${descripcion}: tiene ${bloqueos.join(', ')} asociados.`);
        return;
    }
    if (confirm(`¿Eliminar ${descripcion}?\nEsta acción no se puede deshacer.`)) {
        router.delete(href, { preserveScroll: true, ...opciones });
    }
}
