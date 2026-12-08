<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Imprimir resultados y ticket de las historias clínicas queda, por ahora,
 * sólo para Recepción (los administradores siempre pueden). Se quita el
 * permiso de los demás roles y de los usuarios que no son de Recepción, y se
 * asegura en el rol Recepción y en sus usuarios.
 */
return new class extends Migration
{
    private const PERMISO = 'historias-clinicas.imprimir_resultado';

    private const ROL = 'Recepción';

    public function up(): void
    {
        $ahora = now();

        foreach (DB::table('roles_usuario')->get(['id', 'nombre', 'permisos_granulares']) as $rol) {
            $permisos = collect(json_decode($rol->permisos_granulares ?? '[]', true) ?: []);
            $nuevos = $rol->nombre === self::ROL
                ? $permisos->push(self::PERMISO)->unique()
                : $permisos->reject(fn ($p) => $p === self::PERMISO);

            DB::table('roles_usuario')->where('id', $rol->id)->update([
                'permisos_granulares' => json_encode($nuevos->values()->all()),
                'updated_at' => $ahora,
            ]);
        }

        $recepcion = DB::table('roles_usuario')->where('nombre', self::ROL)->value('id');
        $deRecepcion = $recepcion
            ? DB::table('users')->where('rol_id', $recepcion)->pluck('id')
            : collect();

        DB::table('user_permisos_granulares')
            ->where('clave', self::PERMISO)
            ->whereNotIn('user_id', $deRecepcion)
            ->delete();

        DB::table('user_permisos_granulares')->insertOrIgnore(
            $deRecepcion->map(fn ($id) => [
                'user_id' => $id, 'clave' => self::PERMISO, 'created_at' => $ahora, 'updated_at' => $ahora,
            ])->all()
        );
    }

    public function down(): void
    {
        // El reparto anterior del permiso no se puede reconstruir.
    }
};
