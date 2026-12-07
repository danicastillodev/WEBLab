<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Serología captura observaciones e información adicional (archivos).
     */
    public function up(): void
    {
        DB::table('areas')
            ->whereIn('nombre', ['Serología', 'Serologia'])
            ->where('perfil_diagnostico', 'general')
            ->update(['perfil_diagnostico' => 'serologia']);
    }

    public function down(): void
    {
        DB::table('areas')->where('perfil_diagnostico', 'serologia')->update(['perfil_diagnostico' => 'general']);
    }
};
