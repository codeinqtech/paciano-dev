<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('events_category_advantage_images', function (Blueprint $table) {
            $table->id();
            $table->string('category_slug', 32);
            $table->string('title', 200)->nullable();
            $table->string('image_path', 500)->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['category_slug', 'sort_order']);
        });

        if (! Schema::hasTable('events_category_experience_items')) {
            return;
        }

        $rows = DB::table('events_category_experience_items')
            ->whereNotNull('image_path')
            ->where('image_path', '!=', '')
            ->orderBy('category_slug')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        foreach ($rows as $row) {
            $exists = DB::table('events_category_advantage_images')
                ->where('category_slug', $row->category_slug)
                ->where('image_path', $row->image_path)
                ->exists();

            if ($exists) {
                continue;
            }

            DB::table('events_category_advantage_images')->insert([
                'category_slug' => $row->category_slug,
                'title' => $row->title,
                'image_path' => $row->image_path,
                'sort_order' => (int) $row->sort_order,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('events_category_advantage_images');
    }
};