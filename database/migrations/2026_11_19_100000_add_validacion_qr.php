<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Folio aleatorio de cada diagnóstico cuyo resultado se valida con el QR
     * de la hoja, y el número de autorización del laboratorio que se muestra
     * en la validación.
     */
    public function up(): void
    {
        Schema::table('diagnosticos', function (Blueprint $table) {
            $table->string('folio_validacion', 20)->nullable()->unique()->after('fecha_emision');
        });

        Schema::table('datos_generales', function (Blueprint $table) {
            $table->string('numero_autorizacion', 100)->nullable()->after('jefe_laboratorio');
        });
    }

    public function down(): void
    {
        Schema::table('diagnosticos', function (Blueprint $table) {
            $table->dropUnique(['folio_validacion']);
            $table->dropColumn('folio_validacion');
        });

        Schema::table('datos_generales', function (Blueprint $table) {
            $table->dropColumn('numero_autorizacion');
        });
    }
};
