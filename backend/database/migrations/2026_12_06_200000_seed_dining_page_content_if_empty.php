<?php

use Database\Seeders\DiningPageContentSeeder;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('dining_highlight_items')) {
            return;
        }

        $hasHighlights = \App\Models\DiningHighlightItem::query()->exists();
        $hasSpaces = Schema::hasTable('dining_space_items')
            && \App\Models\DiningSpaceItem::query()->exists();

        if ($hasHighlights && $hasSpaces) {
            return;
        }

        (new DiningPageContentSeeder)->run();
    }

    public function down(): void
    {
        // Non-destructive seed migration — no rollback.
    }
};