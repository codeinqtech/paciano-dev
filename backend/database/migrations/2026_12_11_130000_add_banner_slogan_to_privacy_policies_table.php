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
            $table->string('banner_slogan', 255)->nullable()->after('banner');
        });

        $defaultSlogan = 'Your privacy matters to us.';

        DB::table('privacy_policies')
            ->where(function ($query) {
                $query->whereNull('banner_slogan')
                    ->orWhere('banner_slogan', '');
            })
            ->update([
                'banner_slogan' => $defaultSlogan,
                'updated_at' => now(),
            ]);
    }

    public function down(): void
    {
        Schema::table('privacy_policies', function (Blueprint $table) {
            $table->dropColumn('banner_slogan');
        });
    }
};