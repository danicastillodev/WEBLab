<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Un análisis de la historia clínica puede llevar más de un tipo de muestra.
 * La columna muestras.tipo_muestra_id se conserva con el primero, que es el
 * que usa la captura de diagnósticos.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('muestra_tipo_muestra', function (Blueprint $table) {
            $table->foreignId('muestra_id')->constrained('muestras')->cascadeOnDelete();
            $table->foreignId('tipo_muestra_id')->constrained('tipo_muestras')->cascadeOnDelete();
            $table->unsignedSmallInteger('orden')->default(0);
            $table->primary(['muestra_id', 'tipo_muestra_id']);
        });

        DB::table('muestra_tipo_muestra')->insertUsing(
            ['muestra_id', 'tipo_muestra_id'],
            DB::table('muestras')->whereNotNull('tipo_muestra_id')->select('id', 'tipo_muestra_id')
        );
    }

    public function down(): void
    {
        Schema::dropIfExists('muestra_tipo_muestra');
    }
};
