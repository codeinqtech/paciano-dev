<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('stay_page_day_images', function (Blueprint $table) {
            $table->string('time')->nullable();
            $table->text('description')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('stay_page_day_images', function (Blueprint $table) {
            $table->dropColumn(['time', 'description']);
        });
    }
};
