<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('stay_page_day_images')) {
            $this->migrateDayImages();
        }

        if (Schema::hasTable('stay_page_escapes')) {
            $this->migrateEscapeImages();
        }
    }

    public function down(): void
    {
        // Non-destructive data migration.
    }

    private function migrateDayImages(): void
    {
        $rows = DB::table('stay_page_day_images')->select('id', 'image')->get();

        foreach ($rows as $row) {
            $newPath = $this->moveLegacyPath($row->image, 'day');
            if ($newPath !== null && $newPath !== $row->image) {
                DB::table('stay_page_day_images')
                    ->where('id', $row->id)
                    ->update(['image' => $newPath]);
            }
        }
    }

    private function migrateEscapeImages(): void
    {
        $rows = DB::table('stay_page_escapes')
            ->select('id', 'background_image')
            ->whereNotNull('background_image')
            ->get();

        foreach ($rows as $row) {
            $newPath = $this->moveLegacyPath($row->background_image, 'escape');
            if ($newPath !== null && $newPath !== $row->background_image) {
                DB::table('stay_page_escapes')
                    ->where('id', $row->id)
                    ->update(['background_image' => $newPath]);
            }
        }
    }

    private function moveLegacyPath(string $path, string $slot): ?string
    {
        $path = str_replace('\\', '/', trim($path));
        if ($path === '') {
            return null;
        }

        if (str_starts_with($path, 'uploads/')) {
            return $path;
        }

        $relative = str_starts_with($path, 'stay-page/')
            ? $path
            : 'stay-page/'.$slot.'/'.basename($path);

        $fromStorage = storage_path('app/public/'.str_replace('/', DIRECTORY_SEPARATOR, $relative));
        $targetRelative = 'uploads/'.$relative;
        $toPublic = public_path(str_replace('/', DIRECTORY_SEPARATOR, $targetRelative));

        if (is_file($fromStorage)) {
            File::ensureDirectoryExists(dirname($toPublic), 0755, true);
            if (! is_file($toPublic)) {
                File::copy($fromStorage, $toPublic);
            }

            return $targetRelative;
        }

        return 'uploads/'.$relative;
    }
};