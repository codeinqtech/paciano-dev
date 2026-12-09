<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('home_stay_items', function (Blueprint $table) {
            $table->string('photo_4_name')->nullable();
            $table->string('photo_4_path')->nullable();

            $table->string('photo_5_name')->nullable();
            $table->string('photo_5_path')->nullable();

            // Keep existing three photos visible by default.
            $table->boolean('show_photo_1')->default(true);
            $table->boolean('show_photo_2')->default(true);
            $table->boolean('show_photo_3')->default(true);

            // New photos remain hidden until selected.
            $table->boolean('show_photo_4')->default(false);
            $table->boolean('show_photo_5')->default(false);
        });
    }

    public function down(): void
    {
        Schema::table('home_stay_items', function (Blueprint $table) {
            $table->dropColumn([
                'photo_4_name',
                'photo_4_path',
                'photo_5_name',
                'photo_5_path',
                'show_photo_1',
                'show_photo_2',
                'show_photo_3',
                'show_photo_4',
                'show_photo_5',
            ]);
        });
    }
};
