<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Registro de las emisiones de diagnóstico que un administrador canceló:
     * quién, cuándo, y qué fecha de emisión tenía el resultado.
     */
    public function up(): void
    {
        Schema::create('cancelaciones_emision', function (Blueprint $table) {
            $table->id();
            $table->foreignId('diagnostico_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->dateTime('fecha_emision')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cancelaciones_emision');
    }
};
