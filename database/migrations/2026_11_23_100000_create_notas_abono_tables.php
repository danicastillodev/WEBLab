<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Notas de abono del sistema anterior (facturacionnotasabono y
     * facturacionnotasabonoconceptos): registran un pago recibido de un
     * cliente, con folio propio, y sus conceptos son líneas de texto libre
     * con importe (las líneas en 0 sólo describen facturas, casos o la
     * referencia de la transferencia). Como las notas de pago, una nota
     * cancelada no se borra: conserva su folio y el motivo.
     */
    public function up(): void
    {
        Schema::create('notas_abono', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('folio')->unique();
            $table->date('fecha');
            $table->foreignId('cliente_id')->constrained('clientes');
            $table->string('concepto');
            $table->string('tipo_pago');
            $table->text('observaciones')->nullable();
            $table->decimal('subtotal', 12, 2)->default(0);
            $table->decimal('iva_porcentaje', 5, 2)->default(0);
            $table->decimal('iva_monto', 12, 2)->default(0);
            $table->decimal('total', 12, 2)->default(0);
            $table->boolean('cancelada')->default(false);
            $table->text('motivo_cancelacion')->nullable();
            $table->timestamp('cancelada_at')->nullable();
            $table->foreignId('cancelada_por')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('nota_abono_conceptos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('nota_abono_id')->constrained('notas_abono')->cascadeOnDelete();
            $table->text('descripcion');
            $table->decimal('importe', 12, 2)->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('nota_abono_conceptos');
        Schema::dropIfExists('notas_abono');
    }
};
