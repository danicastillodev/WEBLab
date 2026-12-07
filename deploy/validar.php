<?php

/**
 * Validación del QR de la hoja de resultados.
 *
 * Archivo aislado: vive en el document root del dominio principal
 * (cefppj.org.mx/validar.php), fuera de la aplicación. .cpanel.yml lo copia
 * en cada deploy. No toca la base de datos: pide los datos del folio a la
 * aplicación (ruta validacion.show), que sólo responde por un folio exacto de
 * un resultado emitido.
 *
 * Se escribe compatible con PHP 7.0, la versión por defecto de la cuenta.
 */

// Página pública: ningún aviso de PHP debe llegar al visitante.
ini_set('display_errors', '0');

// Dónde responde la aplicación; el folio se agrega al final.
$API = 'https://webapp.cefppj.org.mx/validacion/';

function e($valor)
{
    return htmlspecialchars((string) $valor, ENT_QUOTES, 'UTF-8');
}

function consultar($url)
{
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 10,
            CURLOPT_HTTPHEADER => ['Accept: application/json'],
        ]);
        $cuerpo = curl_exec($ch);
        if (PHP_VERSION_ID < 80000) {
            curl_close($ch); // Desde PHP 8 no hace nada y en 8.5 es obsoleta.
        }
    } else {
        $contexto = stream_context_create(['http' => [
            'timeout' => 10,
            'ignore_errors' => true, // Para leer también la respuesta 404.
            'header' => "Accept: application/json\r\n",
        ]]);
        $cuerpo = @file_get_contents($url, false, $contexto);
    }

    // La aplicación siempre contesta {"valido": ...}, también con 404. Si no
    // llegó eso (caída, error 500, demasiadas consultas), no se pudo
    // consultar, que no es lo mismo que "no válido".
    $datos = is_string($cuerpo) ? json_decode($cuerpo, true) : null;

    return is_array($datos) && array_key_exists('valido', $datos) ? $datos : null;
}

$folio = isset($_GET['folio']) ? strtoupper(trim($_GET['folio'])) : '';
$datos = null;
$estado = 'invalido';

if (preg_match('/^[A-Z0-9-]{4,20}$/', $folio)) {
    $datos = consultar($API.rawurlencode($folio));
    if ($datos === null) {
        $estado = 'error';
    } elseif (! empty($datos['valido'])) {
        $estado = ! empty($datos['vigente']) ? 'vigente' : 'vencido';
    }
}

$campos = [
    'numero_caso' => 'Número de caso',
    'fecha_recepcion' => 'Fecha de recepción',
    'fecha_inicio' => 'Fecha de inicio',
    'fecha_conclusion' => 'Fecha de conclusión',
    'cliente' => 'Cliente',
    'resultado' => 'Resultado',
    'laboratorio' => 'Laboratorio',
    'autorizacion' => 'Autorización',
    'animales_explotacion' => 'Animales en la explotación',
    'domicilio_cliente' => 'Domicilio del cliente',
    'numero_muestras' => 'Número de muestras',
    'edad' => 'Edad',
    'funcion' => 'Función',
    'prueba' => 'Prueba',
    'responsable_laboratorio' => 'Responsable de laboratorio',
    'vigencia' => 'Vigencia',
];

$avisos = [
    'vigente' => ['Resultado válido', 'Este documento fue emitido por el laboratorio y se encuentra vigente.'],
    'vencido' => ['Resultado vencido', 'Este documento fue emitido por el laboratorio, pero su vigencia ya terminó.'],
    'invalido' => ['Documento no válido', 'El folio no corresponde a ningún resultado emitido por el laboratorio.'],
    'error' => ['No se pudo verificar', 'Por el momento no es posible consultar el resultado. Intente de nuevo más tarde.'],
];

header('Content-Type: text/html; charset=UTF-8');
header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store');
?>
<!doctype html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>Validación de resultado</title>
    <style>
        * { box-sizing: border-box; }
        body {
            margin: 0;
            background: #f3f4f6;
            color: #111827;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            font-size: 15px;
            line-height: 1.45;
        }
        main { max-width: 640px; margin: 0 auto; padding: 24px 16px 40px; }
        h1 { margin: 0 0 16px; font-size: 18px; font-weight: 600; color: #374151; }
        .aviso { border-radius: 10px; padding: 16px; margin-bottom: 16px; border: 1px solid; }
        .aviso strong { display: block; font-size: 17px; margin-bottom: 2px; }
        .vigente { background: #ecfdf5; border-color: #a7f3d0; color: #065f46; }
        .vencido { background: #fffbeb; border-color: #fde68a; color: #92400e; }
        .invalido { background: #fef2f2; border-color: #fecaca; color: #991b1b; }
        .error { background: #f9fafb; border-color: #e5e7eb; color: #374151; }
        dl { margin: 0; background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden; }
        .fila { display: grid; grid-template-columns: 200px 1fr; gap: 12px; padding: 10px 16px; border-top: 1px solid #f3f4f6; }
        .fila:first-child { border-top: 0; }
        dt { color: #6b7280; font-size: 13px; font-weight: 500; }
        dd { margin: 0; overflow-wrap: anywhere; }
        .folio { margin-top: 16px; font-size: 12px; color: #6b7280; text-align: center; }
        @media (max-width: 520px) {
            .fila { grid-template-columns: 1fr; gap: 2px; }
        }
    </style>
</head>
<body>
<main>
    <h1>Validación de resultado de laboratorio</h1>

    <div class="aviso <?php echo e($estado); ?>">
        <strong><?php echo e($avisos[$estado][0]); ?></strong>
        <?php echo e($avisos[$estado][1]); ?>
    </div>

    <?php if ($estado === 'vigente' || $estado === 'vencido') { ?>
        <dl>
            <?php foreach ($campos as $clave => $etiqueta) { ?>
                <div class="fila">
                    <dt><?php echo e($etiqueta); ?></dt>
                    <dd><?php
                        $valor = isset($datos[$clave]) ? $datos[$clave] : null;
                echo ($valor === null || $valor === '') ? '—' : e($valor);
                ?></dd>
                </div>
            <?php } ?>
        </dl>
    <?php } ?>

    <?php if ($folio !== '') { ?>
        <p class="folio">Folio: <?php echo e($folio); ?></p>
    <?php } ?>
</main>
</body>
</html>
