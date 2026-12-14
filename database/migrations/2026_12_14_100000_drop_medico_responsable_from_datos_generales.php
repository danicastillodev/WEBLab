<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** El PCR de influenza aviar ya firma como cualquier análisis. */
    public function up(): void
    {
        Schema::table('datos_generales', function (Blueprint $table) {
            $table->dropColumn('medico_responsable');
        });
    }

    public function down(): void
    {
        Schema::table('datos_generales', function (Blueprint $table) {
            $table->string('medico_responsable', 150)->nullable()->after('jefe_laboratorio');
        });
    }
};
