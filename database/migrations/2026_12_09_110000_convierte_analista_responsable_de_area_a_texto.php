<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * El analista responsable del área deja de ser una referencia al catálogo
     * de Analistas y pasa a ser un nombre libre: no siempre coincide con un
     * registro de ese catálogo.
     *
     * Se actualiza fila por fila (en vez de un UPDATE con JOIN) porque SQLite,
     * usado en las pruebas, no soporta esa sintaxis.
     */
    public function up(): void
    {
        Schema::table('areas', function (Blueprint $table) {
            $table->string('analista_responsable')->nullable()->after('perfil_diagnostico');
        });

        DB::table('areas')->whereNotNull('analista_responsable_id')->orderBy('id')->each(function ($area) {
            $nombre = DB::table('analistas')->where('id', $area->analista_responsable_id)->value('nombre');

            if ($nombre !== null) {
                DB::table('areas')->where('id', $area->id)->update(['analista_responsable' => $nombre]);
            }
        });

        Schema::table('areas', function (Blueprint $table) {
            $table->dropForeign(['analista_responsable_id']);
            $table->dropColumn('analista_responsable_id');
        });
    }

    public function down(): void
    {
        Schema::table('areas', function (Blueprint $table) {
            $table->foreignId('analista_responsable_id')->nullable()->after('perfil_diagnostico')
                ->constrained('analistas')->nullOnDelete();
        });

        DB::table('areas')->whereNotNull('analista_responsable')->orderBy('id')->each(function ($area) {
            $analistaId = DB::table('analistas')->where('nombre', $area->analista_responsable)->value('id');

            if ($analistaId !== null) {
                DB::table('areas')->where('id', $area->id)->update(['analista_responsable_id' => $analistaId]);
            }
        });

        Schema::table('areas', function (Blueprint $table) {
            $table->dropColumn('analista_responsable');
        });
    }
};
