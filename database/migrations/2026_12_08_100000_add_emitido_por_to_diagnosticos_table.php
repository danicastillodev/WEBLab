<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Usuario que emitió el diagnóstico: su nombre firma como analista en la
 * hoja de resultados.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('diagnosticos', function (Blueprint $table) {
            $table->foreignId('emitido_por')->nullable()->after('fecha_emision')
                ->constrained('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('diagnosticos', function (Blueprint $table) {
            $table->dropConstrainedForeignId('emitido_por');
        });
    }
};
