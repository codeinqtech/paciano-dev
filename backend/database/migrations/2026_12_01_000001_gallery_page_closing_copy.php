<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('gallery_pages')) {
            return;
        }

        Schema::table('gallery_pages', function (Blueprint $table) {
            if (! Schema::hasColumn('gallery_pages', 'closing_line_primary')) {
                $table->string('closing_line_primary', 220)->nullable()->after('closing_image_path');
            }
            if (! Schema::hasColumn('gallery_pages', 'closing_line_accent')) {
                $table->string('closing_line_accent', 220)->nullable()->after('closing_line_primary');
            }
        });
    }

    public function down(): void
    {
        if (! Schema::hasTable('gallery_pages')) {
            return;
        }

        Schema::table('gallery_pages', function (Blueprint $table) {
            if (Schema::hasColumn('gallery_pages', 'closing_line_accent')) {
                $table->dropColumn('closing_line_accent');
            }
            if (Schema::hasColumn('gallery_pages', 'closing_line_primary')) {
                $table->dropColumn('closing_line_primary');
            }
        });
    }
};