<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * El número exterior de la dirección deja de ser obligatorio (ranchos y
 * domicilios sin número).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('direcciones', function (Blueprint $table) {
            $table->string('numero_exterior')->nullable()->change();
        });
    }

    public function down(): void
    {
        DB::table('direcciones')->whereNull('numero_exterior')->update(['numero_exterior' => 'S/N']);

        Schema::table('direcciones', function (Blueprint $table) {
            $table->string('numero_exterior')->nullable(false)->change();
        });
    }
};
