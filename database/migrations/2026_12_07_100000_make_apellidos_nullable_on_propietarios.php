<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Los apellidos del propietario dejan de ser obligatorios (p. ej. empresas o
 * ranchos que se registran solo con nombre).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('propietarios', function (Blueprint $table) {
            $table->string('apellidos')->nullable()->change();
        });
    }

    public function down(): void
    {
        DB::table('propietarios')->whereNull('apellidos')->update(['apellidos' => '']);

        Schema::table('propietarios', function (Blueprint $table) {
            $table->string('apellidos')->nullable(false)->change();
        });
    }
};
