<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * La descripción de las normas pasa de texto plano a HTML con formato
     * (cursivas, negritas, subrayado): se escapa el texto y los saltos de
     * línea se vuelven <br>, para que se imprima igual que antes.
     */
    public function up(): void
    {
        DB::table('normas')->whereNotNull('descripcion')->get(['id', 'descripcion'])
            ->each(fn ($norma) => DB::table('normas')->where('id', $norma->id)->update([
                'descripcion' => preg_replace('/\r\n|\r|\n/', '<br>', htmlspecialchars($norma->descripcion, ENT_QUOTES | ENT_HTML5, 'UTF-8', false)),
            ]));
    }

    public function down(): void
    {
        DB::table('normas')->whereNotNull('descripcion')->get(['id', 'descripcion'])
            ->each(fn ($norma) => DB::table('normas')->where('id', $norma->id)->update([
                'descripcion' => html_entity_decode(strip_tags(preg_replace('/<br\s*\/?>/i', "\n", $norma->descripcion)), ENT_QUOTES | ENT_HTML5, 'UTF-8'),
            ]));
    }
};
