<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('home_stays_sections', function (Blueprint $table) {
            $table->string('hero_title_1')->nullable();
            $table->string('hero_title_2')->nullable();
            $table->text('hero_description')->nullable();
            $table->string('hero_img')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('home_stays_sections', function (Blueprint $table) {
            $table->dropColumn([
                'hero_title_1',
                'hero_title_2',
                'hero_description',
                'hero_img',
            ]);
        });
    }
};
