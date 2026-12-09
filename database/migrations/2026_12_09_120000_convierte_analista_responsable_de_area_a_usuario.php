<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * El analista responsable del área deja de ser un nombre libre y pasa a
     * ser un usuario del sistema, para no duplicar nombres que ya existen
     * como cuenta.
     */
    public function up(): void
    {
        Schema::table('areas', function (Blueprint $table) {
            $table->foreignId('analista_responsable_id')->nullable()->after('perfil_diagnostico')
                ->constrained('users')->nullOnDelete();
        });

        DB::table('areas')->whereNotNull('analista_responsable')->orderBy('id')->each(function ($area) {
            $usuarioId = DB::table('users')->where('name', $area->analista_responsable)->value('id');

            if ($usuarioId !== null) {
                DB::table('areas')->where('id', $area->id)->update(['analista_responsable_id' => $usuarioId]);
            }
        });

        Schema::table('areas', function (Blueprint $table) {
            $table->dropColumn('analista_responsable');
        });
    }

    public function down(): void
    {
        Schema::table('areas', function (Blueprint $table) {
            $table->string('analista_responsable')->nullable()->after('perfil_diagnostico');
        });

        DB::table('areas')->whereNotNull('analista_responsable_id')->orderBy('id')->each(function ($area) {
            $nombre = DB::table('users')->where('id', $area->analista_responsable_id)->value('name');

            if ($nombre !== null) {
                DB::table('areas')->where('id', $area->id)->update(['analista_responsable' => $nombre]);
            }
        });

        Schema::table('areas', function (Blueprint $table) {
            $table->dropForeign(['analista_responsable_id']);
            $table->dropColumn('analista_responsable_id');
        });
    }
};
