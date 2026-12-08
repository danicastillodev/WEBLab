<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Análisis complementarios: los que se agregan desde el diagnóstico de una
 * necropsia quedan ligados a ella en `muestra_origen_id`. En las necropsias
 * el resultado de cada muestra (positivo, negativo...) es opcional.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('muestras', function (Blueprint $table) {
            $table->foreignId('muestra_origen_id')->nullable()->after('historia_clinica_id')
                ->constrained('muestras')->nullOnDelete();
        });

        Schema::table('diagnostico_muestras', function (Blueprint $table) {
            $table->string('resultado', 20)->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('muestras', function (Blueprint $table) {
            $table->dropConstrainedForeignId('muestra_origen_id');
        });

        Schema::table('diagnostico_muestras', function (Blueprint $table) {
            $table->string('resultado', 20)->nullable(false)->change();
        });
    }
};
