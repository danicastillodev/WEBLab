<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Título profesional del usuario (MVZ, QFB, Dr...), opcional. */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('titulo', 50)->nullable()->after('name');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('titulo');
        });
    }
};
