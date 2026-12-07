<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Las normas se pueden desactivar desde su catálogo: una norma inactiva deja
 * de ofrecerse al dar de alta o modificar un análisis.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('normas', function (Blueprint $table) {
            $table->boolean('activo')->default(true)->after('descripcion');
        });
    }

    public function down(): void
    {
        Schema::table('normas', function (Blueprint $table) {
            $table->dropColumn('activo');
        });
    }
};
