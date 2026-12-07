<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Serología ya no usa plantillas: el resultado se genera siempre con el
     * mismo texto a partir de las muestras (App\Diagnosticos\Bloques\GeneradorSerologia).
     */
    public function up(): void
    {
        Schema::dropIfExists('plantillas_resultado');

        DB::table('user_permissions')->where('modulo', 'plantillas-resultado')->delete();
    }

    public function down(): void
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
    }
};
