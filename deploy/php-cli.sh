#!/bin/sh
# Imprime el comando de PHP CLI que debe usar el deploy (binario + flags -d).
#
# En este servidor el alt-php de CloudLinux arranca la CLI casi sin módulos:
# los que el selector activa para la web no se cargan en la línea de comandos.
# artisan moría primero con 'Class "DOMDocument" not found' (Termwind) y luego
# con 'Call to undefined function mb_split()'. Por cada binario 8.3+ se mira
# qué extensiones requeridas faltan y se intenta cargarlas con -d extension=X.so.
# Se usa el primero que termine con todas cargadas.
#
# Si no hay ninguno, no imprime nada y explica en stderr qué faltó.

REQUERIDAS="ctype dom fileinfo filter hash iconv json mbstring openssl pcre session tokenizer xml simplexml xmlwriter pdo pdo_mysql"

CANDIDATOS="/opt/cpanel/ea-php83/root/usr/bin/php /opt/alt/php83/usr/bin/php /opt/cpanel/ea-php84/root/usr/bin/php /opt/alt/php84/usr/bin/php /usr/local/bin/php"

tiene() {
    # $1 binario, $2 flags acumulados, $3 extensión
    "$1" $2 -r 'exit(extension_loaded($argv[1]) ? 0 : 1);' "$3" 2>/dev/null
}

for p in $CANDIDATOS; do
    [ -x "$p" ] || continue
    "$p" -r 'exit(PHP_VERSION_ID >= 80300 ? 0 : 1);' 2>/dev/null || continue

    flags=""
    faltan=""
    for ext in $REQUERIDAS; do
        tiene "$p" "$flags" "$ext" && continue
        if tiene "$p" "$flags -d extension=$ext.so" "$ext"; then
            flags="$flags -d extension=$ext.so"
        else
            faltan="$faltan $ext"
        fi
    done

    if [ -z "$faltan" ]; then
        echo "$p$flags"
        exit 0
    fi
    echo "AVISO - $p no sirve, le faltan:$faltan" >&2
done

exit 1
