<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Plantillas para generar el texto del resultado a partir de las
     * cantidades capturadas por resultado (App\Diagnosticos\Bloques\PlantillaResultado).
     */
    public function up(): void
    {
        Schema::create('plantillas_resultado', function (Blueprint $table) {
            $table->id();
            $table->string('nombre', 100)->unique();
            $table->string('muestra_singular', 100);
            $table->string('muestra_plural', 100);
            $table->string('texto', 500);
            $table->boolean('repetir_muestra')->default(true);
            $table->timestamps();
        });

        // Las que ya se usaban en Serología.
        DB::table('plantillas_resultado')->insert([
            [
                'nombre' => 'Ojo azul - Inhibición de la hemoaglutinación',
                'muestra_singular' => 'SUERO SANGUINEO',
                'muestra_plural' => 'SUEROS SANGUINEOS',
                'texto' => 'A ANTICUERPOS CONTRA LA ENFERMEDAD DE OJO AZUL POR LA TECNICA DE INHIBICIÓN DE LA HEMOAGLUTINACIÓN',
                'repetir_muestra' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombre' => 'PRRS - ELISA en fluido oral',
                'muestra_singular' => 'MUESTRA DE FLUIDO ORAL',
                'muestra_plural' => 'MUESTRAS DE FLUIDOS ORALES',
                'texto' => 'A ANTICUERPOS CONTRA PRRS POR LA TECNICA DE ELISA',
                'repetir_muestra' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('plantillas_resultado');
    }
};
