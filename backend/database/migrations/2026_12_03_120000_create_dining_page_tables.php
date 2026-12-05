<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dining_pages', function (Blueprint $table) {
            $table->id();
            $table->string('hero_eyebrow', 120)->nullable();
            $table->string('hero_title_main', 200)->nullable();
            $table->string('hero_title_accent', 200)->nullable();
            $table->text('hero_description')->nullable();
            $table->string('hero_banner_path', 500)->nullable();
            $table->string('flavours_eyebrow', 120)->nullable();
            $table->string('flavours_title_main', 200)->nullable();
            $table->string('flavours_title_accent', 200)->nullable();
            $table->text('flavours_description')->nullable();
            $table->string('spaces_heading', 200)->nullable();
            $table->text('spaces_subtitle')->nullable();
            $table->timestamps();
        });

        Schema::create('dining_highlight_items', function (Blueprint $table) {
            $table->id();
            $table->string('title', 200);
            $table->text('description')->nullable();
            $table->string('icon_key', 64)->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('dining_space_items', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 64)->unique();
            $table->string('title', 200);
            $table->text('short_description')->nullable();
            $table->text('description')->nullable();
            $table->string('image_path', 500)->nullable();
            $table->json('features')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dining_space_items');
        Schema::dropIfExists('dining_highlight_items');
        Schema::dropIfExists('dining_pages');
    }
};