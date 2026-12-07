<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Cada área del sistema anterior con su captura propia. Sólo se tocan
     * las que siguen en el perfil general, por si ya se les asignó otro.
     */
    private const PERFILES = [
        'patologia' => ['Patología', 'Patologia'],
        'bacteriologia' => ['Bacteriología', 'Bacteriologia'],
        'virologia' => ['Virología', 'Virologia'],
        'toxicologia' => ['Toxicología', 'Toxicologia'],
        'tuberculosis' => ['Tuberculosis'],
        'recepcion' => ['Recepción', 'Recepcion'],
    ];

    public function up(): void
    {
        foreach (self::PERFILES as $perfil => $nombres) {
            DB::table('areas')
                ->whereIn('nombre', $nombres)
                ->where('perfil_diagnostico', 'general')
                ->update(['perfil_diagnostico' => $perfil]);
        }
    }

    public function down(): void
    {
        DB::table('areas')
            ->whereIn('perfil_diagnostico', array_keys(self::PERFILES))
            ->update(['perfil_diagnostico' => 'general']);
    }
};
