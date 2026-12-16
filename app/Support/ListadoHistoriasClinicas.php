<?php

namespace App\Support;

use App\Models\Especie;
use App\Models\Explotacion;
use App\Models\FuncionZootecnica;
use App\Models\Propietario;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

/**
 * Columnas y orden del listado de historias clínicas, configurables por usuario.
 *
 * Las preferencias se guardan en users.preferencias['historias_clinicas'] como
 * ['columnas' => [clave, ...], 'orden' => ['campo' => clave, 'direccion' => 'asc'|'desc']].
 * Una clave que ya no exista (columna retirada) se descarta al leerlas.
 */
class ListadoHistoriasClinicas
{
    public const PREFERENCIA = 'historias_clinicas';

    /** Columnas disponibles, en su orden por defecto: clave => [etiqueta, ordenable]. */
    public const COLUMNAS = [
        'numero_caso' => ['No. Caso', true],
        'analisis' => ['Análisis', false],
        'propietario' => ['Propietario', true],
        'explotacion' => ['Explotación', true],
        'fecha_recepcion' => ['Fecha Recepción', true],
        'fecha_muestra' => ['Fecha Muestra', true],
        'estado' => ['Status', true],
        'impreso' => ['Impreso', true],
        'registro' => ['Registró', true],
        'ejercicio' => ['Ejercicio', true],
        'especie' => ['Especie', true],
        'funcion_zootecnica' => ['Función Zootécnica', true],
    ];

    /** Columnas que no se muestran mientras el usuario no las active. */
    public const OCULTAS_POR_DEFECTO = ['analisis', 'ejercicio', 'especie', 'funcion_zootecnica'];

    public const ORDEN_POR_DEFECTO = ['campo' => 'fecha_recepcion', 'direccion' => 'desc'];

    /** @return list<array{clave: string, etiqueta: string, ordenable: bool}> */
    public static function disponibles(): array
    {
        return array_map(
            fn (string $clave) => [
                'clave' => $clave,
                'etiqueta' => self::COLUMNAS[$clave][0],
                'ordenable' => self::COLUMNAS[$clave][1],
            ],
            array_keys(self::COLUMNAS),
        );
    }

    /** @return list<string> */
    public static function ordenables(): array
    {
        return array_keys(array_filter(self::COLUMNAS, fn ($c) => $c[1]));
    }

    /**
     * @return array{columnas: list<string>, orden: array{campo: string, direccion: string}}
     */
    public static function preferencias(?User $usuario): array
    {
        $guardadas = $usuario?->preferencias[self::PREFERENCIA] ?? [];

        $columnas = array_values(array_unique(array_filter(
            (array) ($guardadas['columnas'] ?? []),
            fn ($clave) => is_string($clave) && array_key_exists($clave, self::COLUMNAS),
        )));
        if ($columnas === []) {
            $columnas = array_values(array_diff(array_keys(self::COLUMNAS), self::OCULTAS_POR_DEFECTO));
        }

        $orden = $guardadas['orden'] ?? [];
        $orden = in_array($orden['campo'] ?? null, self::ordenables(), true)
            && in_array($orden['direccion'] ?? null, ['asc', 'desc'], true)
            ? ['campo' => $orden['campo'], 'direccion' => $orden['direccion']]
            : self::ORDEN_POR_DEFECTO;

        return ['columnas' => $columnas, 'orden' => $orden];
    }

    /**
     * Guarda los cambios dados (columnas y/o orden) sobre lo que ya tenía el
     * usuario; con $restablecer vuelve a los valores por defecto.
     *
     * @param  array{columnas?: list<string>, orden?: array{campo: string, direccion: string}}  $cambios
     */
    public static function guardar(User $usuario, array $cambios, bool $restablecer = false): void
    {
        $todas = $usuario->preferencias ?? [];

        if ($restablecer) {
            unset($todas[self::PREFERENCIA]);
        } else {
            // Solo se guarda lo que el usuario cambió: si nunca eligió columnas,
            // le siguen tocando las de por defecto aunque estas cambien.
            $todas[self::PREFERENCIA] = array_merge($todas[self::PREFERENCIA] ?? [], $cambios);
        }

        $usuario->forceFill(['preferencias' => $todas ?: null])->save();
    }

    /** Ordena la consulta por la columna elegida; el id desempata. */
    public static function ordenar(Builder $consulta, string $campo, string $direccion): Builder
    {
        $porPropietario = fn (string $columna) => Propietario::select($columna)
            ->whereColumn('propietarios.id', 'historias_clinicas.propietario_id');

        match ($campo) {
            // El número de caso se reinicia cada ejercicio.
            'numero_caso' => $consulta->orderBy('ejercicio', $direccion)->orderBy('numero_caso', $direccion),
            'propietario' => $consulta->orderBy($porPropietario('nombre'), $direccion)
                ->orderBy($porPropietario('apellidos'), $direccion),
            'explotacion' => $consulta->orderBy(Explotacion::select('nombre')
                ->whereColumn('explotaciones.id', 'historias_clinicas.explotacion_id'), $direccion),
            'especie' => $consulta->orderBy(Especie::select('nombre')
                ->whereColumn('especies.id', 'historias_clinicas.especie_id'), $direccion),
            'funcion_zootecnica' => $consulta->orderBy(FuncionZootecnica::select('nombre')
                ->whereColumn('funcion_zootecnicas.id', 'historias_clinicas.funcion_zootecnica_id'), $direccion),
            'registro' => $consulta->orderBy(User::select('name')
                ->whereColumn('users.id', 'historias_clinicas.created_by'), $direccion),
            default => $consulta->orderBy($campo, $direccion),
        };

        return $consulta->orderBy('historias_clinicas.id', $direccion);
    }
}
