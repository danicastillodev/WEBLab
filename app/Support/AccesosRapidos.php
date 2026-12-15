<?php

namespace App\Support;

use App\Models\User;

/**
 * Accesos rápidos de la página de inicio, configurables por usuario desde
 * Seguridad → Datos personales.
 *
 * Se guardan en users.preferencias['accesos_rapidos'] como la lista ordenada
 * de claves elegidas; una lista vacía significa "ninguno". Sin preferencia
 * guardada se usan los de POR_DEFECTO. La presentación de cada acceso (título,
 * icono, ruta y permiso que lo muestra) vive en resources/js/utils/accesosRapidos.js,
 * que debe tener las mismas claves que CLAVES.
 */
class AccesosRapidos
{
    public const PREFERENCIA = 'accesos_rapidos';

    public const CLAVES = [
        'nueva-historia',
        'historias',
        'diagnosticos',
        'nueva-nota-pago',
        'notas-pago',
        'notas-abono',
        'movimientos-notas-pago',
        'clientes',
        'productos',
        'propietarios',
        'especies',
        'razas',
        'pruebas',
        'tipos-muestra',
        'analisis',
        'cuestionario',
        'datos-generales',
        'usuarios',
        'roles',
        'datos-personales',
    ];

    /** Máximo de accesos en el inicio (el formulario usa el mismo límite). */
    public const MAXIMO = 9;

    public const POR_DEFECTO = [
        'nueva-historia',
        'historias',
        'nueva-nota-pago',
        'propietarios',
        'datos-personales',
    ];

    /**
     * Claves elegidas por el usuario, en su orden. Una clave que ya no exista
     * (acceso retirado) se descarta al leerlas.
     *
     * @return list<string>
     */
    public static function elegidos(?User $usuario): array
    {
        $guardados = $usuario?->preferencias[self::PREFERENCIA] ?? null;

        if (! is_array($guardados)) {
            return self::POR_DEFECTO;
        }

        return array_values(array_unique(array_filter(
            $guardados,
            fn ($clave) => is_string($clave) && in_array($clave, self::CLAVES, true),
        )));
    }

    /**
     * Guarda la lista de accesos del usuario; con null vuelve a los de por
     * defecto.
     *
     * @param  list<string>|null  $claves
     */
    public static function guardar(User $usuario, ?array $claves): void
    {
        $todas = $usuario->preferencias ?? [];

        if ($claves === null) {
            unset($todas[self::PREFERENCIA]);
        } else {
            $todas[self::PREFERENCIA] = array_values($claves);
        }

        $usuario->forceFill(['preferencias' => $todas ?: null])->save();
    }
}
