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
        Schema::create('terms_and_condition_sections', function (Blueprint $table) {
            $table->id();

            $table->foreignId('terms_and_condition_id')
                ->constrained('terms_and_conditions')
                ->cascadeOnDelete();

            $table->string('icon')->nullable();
            $table->string('label');
            $table->longText('content')->nullable();
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('sort_order')->default(0);

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('terms_and_condition_sections');
    }
};
