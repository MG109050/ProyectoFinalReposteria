<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('postres', function (Blueprint $table) {
    $table->id();
    $table->string('codigo', 30)->unique();
    $table->string('nombre');
    $table->string('categoria');
    $table->decimal('precio', 8, 2);
    $table->unsignedInteger('stock')->default(0);
    $table->timestamps();
});
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('postres');
    }
};
