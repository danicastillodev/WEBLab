<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Cada tipo de muestra de un análisis lleva su propia cantidad; la cantidad
 * del análisis es la suma de todas.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('muestra_tipo_muestra', function (Blueprint $table) {
            $table->unsignedInteger('cantidad')->default(1)->after('tipo_muestra_id');
        });

        // Los análisis que ya tenían un solo tipo se quedan con su cantidad.
        $unicos = DB::table('muestra_tipo_muestra')
            ->select('muestra_id')
            ->groupBy('muestra_id')
            ->havingRaw('count(*) = 1')
            ->pluck('muestra_id');

        DB::table('muestras')->whereIn('id', $unicos)->get(['id', 'cantidad'])
            ->each(fn ($m) => DB::table('muestra_tipo_muestra')
                ->where('muestra_id', $m->id)
                ->update(['cantidad' => max(1, (int) $m->cantidad)]));
    }

    public function down(): void
    {
        Schema::table('muestra_tipo_muestra', function (Blueprint $table) {
            $table->dropColumn('cantidad');
        });
    }
};
