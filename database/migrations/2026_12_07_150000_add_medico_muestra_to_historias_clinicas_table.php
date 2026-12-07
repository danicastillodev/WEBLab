<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Médico que tomó la muestra. Se captura en la historia clínica;
     * obligatorio cuando trae un PCR de influenza aviar.
     */
    public function up(): void
    {
        Schema::table('historias_clinicas', function (Blueprint $table) {
            $table->string('medico_muestra', 150)->nullable()->after('animales_enfermos');
        });
    }

    public function down(): void
    {
        Schema::table('historias_clinicas', function (Blueprint $table) {
            $table->dropColumn('medico_muestra');
        });
    }
};
