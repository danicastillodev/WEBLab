<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Perfil de captura de diagnóstico de cada área (App\Diagnosticos\PerfilDiagnostico).
     */
    public function up(): void
    {
        Schema::table('areas', function (Blueprint $table) {
            $table->string('perfil_diagnostico', 30)->default('general')->after('nombre');
        });

        // El generador de bacteria y prueba ya se usaba en Brucella.
        DB::table('areas')->where('nombre', 'Brucella')->update(['perfil_diagnostico' => 'brucella']);
    }

    public function down(): void
    {
        Schema::table('areas', function (Blueprint $table) {
            $table->dropColumn('perfil_diagnostico');
        });
    }
};
