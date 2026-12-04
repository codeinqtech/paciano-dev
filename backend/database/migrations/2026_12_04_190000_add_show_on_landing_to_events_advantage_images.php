<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('events_category_advantage_images', function (Blueprint $table) {
            $table->boolean('show_on_landing')->default(false)->after('image_path');
        });

        if (! Schema::hasTable('events_category_experience_items')) {
            return;
        }

        $landingRows = DB::table('events_category_experience_items')
            ->where('show_on_landing', true)
            ->whereNotNull('image_path')
            ->where('image_path', '!=', '')
            ->get();

        foreach ($landingRows as $row) {
            $target = DB::table('events_category_advantage_images')
                ->where('category_slug', $row->category_slug)
                ->where('image_path', $row->image_path)
                ->first();

            if ($target) {
                DB::table('events_category_advantage_images')
                    ->where('category_slug', $row->category_slug)
                    ->update(['show_on_landing' => false]);

                DB::table('events_category_advantage_images')
                    ->where('id', $target->id)
                    ->update(['show_on_landing' => true]);
            }
        }
    }

    public function down(): void
    {
        Schema::table('events_category_advantage_images', function (Blueprint $table) {
            $table->dropColumn('show_on_landing');
        });
    }
};