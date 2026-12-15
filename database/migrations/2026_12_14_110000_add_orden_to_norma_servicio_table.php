<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Orden en que se imprimen las normas de un análisis. Las ya asignadas
     * conservan el orden en que se imprimían (por id de norma).
     */
    public function up(): void
    {
        Schema::table('norma_servicio', function (Blueprint $table) {
            $table->unsignedSmallInteger('orden')->default(0);
        });

        DB::table('norma_servicio')
            ->orderBy('servicio_id')
            ->orderBy('norma_id')
            ->get(['servicio_id', 'norma_id'])
            ->groupBy('servicio_id')
            ->each(fn ($normas) => $normas->values()->each(fn ($fila, $i) => DB::table('norma_servicio')
                ->where('servicio_id', $fila->servicio_id)
                ->where('norma_id', $fila->norma_id)
                ->update(['orden' => $i + 1])));
    }

    public function down(): void
    {
        Schema::table('norma_servicio', function (Blueprint $table) {
            $table->dropColumn('orden');
        });
    }
};
