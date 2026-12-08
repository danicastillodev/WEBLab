<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Quien firma los resultados emitidos en el área (salvo el PCR de
     * influenza aviar, que firma el médico responsable de datos generales).
     */
    public function up(): void
    {
        Schema::table('areas', function (Blueprint $table) {
            $table->foreignId('analista_responsable_id')->nullable()->after('perfil_diagnostico')
                ->constrained('analistas')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('areas', function (Blueprint $table) {
            $table->dropForeign(['analista_responsable_id']);
            $table->dropColumn('analista_responsable_id');
        });
    }
};
