<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('privacy_policies', function (Blueprint $table) {
            $table->string('hero_eyebrow', 190)->nullable()->after('banner_slogan');
            $table->string('hero_title', 190)->nullable()->after('hero_eyebrow');
        });

        DB::table('privacy_policies')
            ->where(function ($query) {
                $query->whereNull('hero_eyebrow')->orWhere('hero_eyebrow', '');
            })
            ->update([
                'hero_eyebrow' => 'Privacy & Data Protection',
                'updated_at' => now(),
            ]);

        DB::table('privacy_policies')
            ->where(function ($query) {
                $query->whereNull('hero_title')->orWhere('hero_title', '');
            })
            ->update([
                'hero_title' => 'Privacy Policy',
                'updated_at' => now(),
            ]);
    }

    public function down(): void
    {
        Schema::table('privacy_policies', function (Blueprint $table) {
            $table->dropColumn(['hero_eyebrow', 'hero_title']);
        });
    }
};