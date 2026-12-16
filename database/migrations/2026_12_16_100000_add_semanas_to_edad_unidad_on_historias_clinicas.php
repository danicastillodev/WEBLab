<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * La edad del animal también se puede capturar en semanas.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('historias_clinicas', function (Blueprint $table) {
            $table->enum('edad_unidad', ['Dias', 'Semanas', 'Meses', 'Años', 'NR', 'NA'])->nullable()->change();
        });
    }

    public function down(): void
    {
        // Las edades en semanas se pasan a días para no perder el dato.
        DB::table('historias_clinicas')->where('edad_unidad', 'Semanas')->update([
            'edad_unidad' => 'Dias',
            'edad_valor' => DB::raw('edad_valor * 7'),
        ]);

        Schema::table('historias_clinicas', function (Blueprint $table) {
            $table->enum('edad_unidad', ['Dias', 'Meses', 'Años', 'NR', 'NA'])->nullable()->change();
        });
    }
};
