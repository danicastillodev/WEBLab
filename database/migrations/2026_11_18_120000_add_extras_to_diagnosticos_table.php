<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Datos de los bloques de captura que son campos sueltos (observaciones,
     * etc.), guardados por clave de bloque. Los bloques con estructura propia
     * (archivos, QR) llevan su tabla.
     */
    public function up(): void
    {
        Schema::table('diagnosticos', function (Blueprint $table) {
            $table->json('extras')->nullable()->after('resultado');
        });

        // PCR captura observaciones.
        DB::table('areas')->where('nombre', 'PCR')->update(['perfil_diagnostico' => 'pcr']);
    }

    public function down(): void
    {
        DB::table('areas')->where('perfil_diagnostico', 'pcr')->update(['perfil_diagnostico' => 'general']);

        Schema::table('diagnosticos', function (Blueprint $table) {
            $table->dropColumn('extras');
        });
    }
};
