<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('enquiries', function (Blueprint $table) {
            $table->string('swyftin_status')
                ->default('pending')
                ->after('whatsapp_error');

            $table->text('swyftin_error')
                ->nullable()
                ->after('swyftin_status');
        });
    }

    public function down(): void
    {
        Schema::table('enquiries', function (Blueprint $table) {
            $table->dropColumn([
                'swyftin_status',
                'swyftin_error',
            ]);
        });
    }
};
