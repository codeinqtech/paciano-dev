<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use RuntimeException;

class HomeMediaService
{
    /** Directory mode when creating upload folders (image/video). */
    private const UPLOAD_DIR_MODE = 0777;

    private ?string $resolvedFfmpegBinary = null;

    private bool $ffmpegLookupDone = false;

    public function storeBannerImage(UploadedFile $file): array
    {
        $dir = $this->uploadDirectory('banner', 'images');

        $name = $this->uniqueName('banner', 'webp');
        $path = $dir.DIRECTORY_SEPARATOR.$name;

        $this->convertImageToWebp($file->getPathname(), $path, 2400);

        return [
            'file_name' => $name,
            'file_path' => 'uploads/banner/images/'.$name,
        ];
    }

    public function storeBannerVideo(UploadedFile $file): array
    {
        $dir = $this->ensureHeroVideoDirectory();

        $name = $this->uniqueName('banner_vid', 'mp4');

        $dest = rtrim($dir, DIRECTORY_SEPARATOR)
            . DIRECTORY_SEPARATOR
            . $name;

        $compression = $this->transcodeVideoToMp4(
            $file,
            $dest,
            'scale=min(1920\\,iw):-2'
        );

        return [
            'file_name' => $name,
            'file_path' => 'media/hero-videos/' . $name,
            'compression' => $compression,
        ];
    }

    public function storeReviewThumbnail(UploadedFile $file, int $year): array
    {
        $dir = $this->uploadDirectory('reviews', (string) $year);

        $name = $this->uniqueName('review_thumb', 'webp');
        $path = $dir.DIRECTORY_SEPARATOR.$name;

        $this->convertImageToWebp($file->getPathname(), $path, 1200);

        return [
            'file_name' => $name,
            'file_path' => 'uploads/reviews/'.$year.'/'.$name,
        ];
    }

    /**
     * Capture first frame of an uploaded review video as WebP thumbnail.
     *
     * @return array{file_name: string, file_path: string}
     */
    public function storeReviewThumbnailFromVideo(string $relativeVideoPath, int $year): array
    {
        $videoFull = public_path(str_replace(['/', '\\'], DIRECTORY_SEPARATOR, $relativeVideoPath));
        if (! is_file($videoFull)) {
            throw new RuntimeException('Video file not found for thumbnail capture.');
        }

        $dir = $this->uploadDirectory('reviews', (string) $year);

        $name = $this->uniqueName('review_thumb', 'webp');
        $path = $dir.DIRECTORY_SEPARATOR.$name;
        $tmpJpg = sys_get_temp_dir().DIRECTORY_SEPARATOR.$this->uniqueName('frame', 'jpg');

        $ffmpegBin = $this->resolveFfmpegBinary();
        if ($ffmpegBin === null) {
            Log::info('ffmpeg unavailable; using placeholder review thumbnail.', [
                'video' => $relativeVideoPath,
            ]);

            return $this->storeReviewPlaceholderThumbnail($year);
        }

        try {
            $this->runFfmpeg([
                $ffmpegBin, '-y', '-i', $videoFull,
                '-ss', '0.25', '-frames:v', '1', '-q:v', '2',
                $tmpJpg,
            ]);

            $this->convertImageToWebp($tmpJpg, $path, 1200);
        } catch (\Throwable $e) {
            Log::warning('Review thumbnail frame capture failed; using placeholder.', [
                'video' => $relativeVideoPath,
                'error' => $e->getMessage(),
            ]);

            return $this->storeReviewPlaceholderThumbnail($year);
        } finally {
            if (is_file($tmpJpg)) {
                @unlink($tmpJpg);
            }
        }

        return [
            'file_name' => $name,
            'file_path' => 'uploads/reviews/'.$year.'/'.$name,
        ];
    }

    /**
     * Neutral poster when ffmpeg is unavailable or frame capture fails (shared hosting).
     *
     * @return array{file_name: string, file_path: string}
     */
    public function storeReviewPlaceholderThumbnail(int $year): array
    {
        if (! function_exists('imagewebp')) {
            throw new RuntimeException(
                'Upload a thumbnail image, or enable GD WebP support on the server.',
            );
        }

        $dir = $this->uploadDirectory('reviews', (string) $year);
        $name = $this->uniqueName('review_thumb', 'webp');
        $path = $dir.DIRECTORY_SEPARATOR.$name;

        $width = 1200;
        $height = 675;
        $image = imagecreatetruecolor($width, $height);
        if ($image === false) {
            throw new RuntimeException('Could not create review thumbnail placeholder.');
        }

        $background = imagecolorallocate($image, 72, 68, 62);
        imagefilledrectangle($image, 0, 0, $width, $height, $background);

        $accent = imagecolorallocate($image, 104, 112, 77);
        imagefilledellipse($image, (int) ($width / 2), (int) ($height / 2), 96, 96, $accent);

        if (! imagewebp($image, $path, 82)) {
            imagedestroy($image);
            throw new RuntimeException('Could not write review thumbnail placeholder.');
        }

        imagedestroy($image);

        return [
            'file_name' => $name,
            'file_path' => 'uploads/reviews/'.$year.'/'.$name,
        ];
    }

    public function storeReviewVideo(UploadedFile $file, int $year): array
    {
        $dir = $this->uploadDirectory('reviews', (string) $year);

        $name = $this->uniqueName('review_vid', 'mp4');
        $dest = $dir.DIRECTORY_SEPARATOR.$name;

        $compression = $this->transcodeVideoToMp4(
            $file,
            $dest,
            'scale=min(1280\\,iw):-2',
        );

        return [
            'file_name' => $name,
            'file_path' => 'uploads/reviews/'.$year.'/'.$name,
            'compression' => $compression,
        ];
    }

    /**
     * @return array{
     *   applied: bool,
     *   original_bytes: int,
     *   stored_bytes: int,
     *   saved_percent: float
     * }
     */
    private function transcodeVideoToMp4(UploadedFile $file, string $dest, string $scaleFilter): array
    {
        if (! $file->isValid()) {
            throw new RuntimeException(
                'Upload failed before the file reached the server. Raise PHP upload_max_filesize and post_max_size to at least 50M for videos (2M for images).',
            );
        }

        $originalBytes = max(0, (int) $file->getSize());
        $ffmpegBin = $this->resolveFfmpegBinary();
        $crf = (string) config('media_upload.video_crf', 26);

        if ($ffmpegBin !== null) {
            try {
                $this->runFfmpeg([
                    $ffmpegBin, '-y', '-i', $file->getPathname(),
                    '-vf', $scaleFilter,
                    '-c:v', 'libx264', '-crf', $crf, '-preset', 'medium',
                    '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart',
                    $dest,
                ]);
                $storedBytes = is_file($dest) ? (int) filesize($dest) : 0;
                if ($storedBytes > 0) {
                    return $this->compressionStats(true, $originalBytes, $storedBytes);
                }
            } catch (RuntimeException $e) {
                Log::warning('Video ffmpeg transcode failed; storing original upload.', [
                    'error' => $e->getMessage(),
                    'bytes' => $originalBytes,
                ]);
                if (is_file($dest)) {
                    @unlink($dest);
                }
            }
        } else {
            Log::warning('Video upload without ffmpeg; storing original file.', [
                'bytes' => $originalBytes,
            ]);
        }

        $this->storeUploadedVideoAsIs($file, $dest);
        $storedBytes = is_file($dest) ? (int) filesize($dest) : $originalBytes;

        return $this->compressionStats(false, $originalBytes, $storedBytes);
    }
    private function ensureHeroVideoDirectory(): string
    {
        $dir = config('filesystems.disks.hero_videos.root');

        if (! is_string($dir) || trim($dir) === '') {
            $dir = dirname(base_path()).DIRECTORY_SEPARATOR.'media'.DIRECTORY_SEPARATOR.'hero-videos';
        }

        $this->ensureDir($dir);

        return $dir;
    }

    private function ensureContactVideoDirectory(): string
    {
        $dir = config('filesystems.disks.contact_videos.root');

        if (! is_string($dir) || trim($dir) === '') {
            $dir = dirname(base_path()).DIRECTORY_SEPARATOR.'media'.DIRECTORY_SEPARATOR.'contact-video';
        }

        $this->ensureDir($dir);

        return $dir;
    }

    private function storeUploadedVideoAsIs(UploadedFile $file, string $dest): void
    {
        $dir = dirname($dest);
        $targetName = basename($dest);
        $file->move($dir, $targetName);

        if (! is_file($dest)) {
            throw new RuntimeException('Could not save the uploaded video. Check folder permissions on public/uploads.');
        }
    }

    /**
     * @return array{
     *   applied: bool,
     *   original_bytes: int,
     *   stored_bytes: int,
     *   saved_percent: float
     * }
     */
    private function compressionStats(bool $applied, int $originalBytes, int $storedBytes): array
    {
        $savedPercent = 0.0;
        if ($applied && $originalBytes > 0 && $storedBytes > 0 && $storedBytes < $originalBytes) {
            $savedPercent = round((1 - ($storedBytes / $originalBytes)) * 100, 1);
        }

        return [
            'applied' => $applied,
            'original_bytes' => $originalBytes,
            'stored_bytes' => $storedBytes,
            'saved_percent' => $savedPercent,
        ];
    }

    public function storeLocationLandscape(UploadedFile $file): array
    {
        $dir = $this->uploadDirectory('banner', 'images');

        $name = $this->uniqueName('location', 'webp');
        $path = $dir.DIRECTORY_SEPARATOR.$name;

        $this->convertImageToWebp($file->getPathname(), $path, 2560);

        return [
            'file_name' => $name,
            'file_path' => 'uploads/banner/images/'.$name,
        ];
    }

    /**
     * @param  string  $folder  e.g. about, experiences, stays, dining
     * @return array{file_name: string, file_path: string}
     */
    public function storeContactPageImage(UploadedFile $file): array
    {
        $dir = $this->uploadDirectory('contact', 'images');

        $name = $this->uniqueName('contact', 'webp');
        $path = $dir.DIRECTORY_SEPARATOR.$name;

        $this->convertImageToWebp($file->getPathname(), $path, 2400);

        return [
            'file_name' => $name,
            'file_path' => 'uploads/contact/images/'.$name,
        ];
    }

    /**
     * @return array{file_name: string, file_path: string, compression?: array<string, mixed>}
     */
    public function storeContactPageVideo(UploadedFile $file): array
    {
        $dir = $this->ensureContactVideoDirectory();

        $name = $this->uniqueName('contact_vid', 'mp4');
        $dest = rtrim($dir, DIRECTORY_SEPARATOR).DIRECTORY_SEPARATOR.$name;

        $compression = $this->transcodeVideoToMp4(
            $file,
            $dest,
            'scale=min(1920\\,iw):-2',
        );

        return [
            'file_name' => $name,
            'file_path' => 'media/contact-video/'.$name,
            'compression' => $compression,
        ];
    }

    public function storeHomeSectionImage(UploadedFile $file, string $folder): array
    {
        $safe = preg_replace('/[^a-z0-9_-]/', '', strtolower($folder)) ?: 'misc';
        $dir = $this->uploadDirectory('home', $safe);

        $name = $this->uniqueName('home_'.$safe, 'webp');
        $path = $dir.DIRECTORY_SEPARATOR.$name;

        $this->convertImageToWebp($file->getPathname(), $path, 2400);

        return [
            'file_name' => $name,
            'file_path' => 'uploads/home/'.$safe.'/'.$name,
        ];
    }

    public function storeGalleryImage(UploadedFile $file, string $folder): array
    {
        $safe = preg_replace('/[^a-z0-9_-]/', '', strtolower($folder)) ?: 'misc';
        $dir = $this->uploadDirectory('gallery', $safe);

        $name = $this->uniqueName('gallery_'.$safe, 'webp');
        $path = $dir.DIRECTORY_SEPARATOR.$name;

        $this->convertImageToWebp($file->getPathname(), $path, 2560);

        return [
            'file_name' => $name,
            'file_path' => 'uploads/gallery/'.$safe.'/'.$name,
        ];
    }

    public function storeEventImage(UploadedFile $file, string $folder): array
    {
        $safe = preg_replace('/[^a-z0-9_-]/', '', strtolower($folder)) ?: 'misc';
        $dir = $this->uploadDirectory('events', $safe);

        $name = $this->uniqueName('events_'.$safe, 'webp');
        $path = $dir.DIRECTORY_SEPARATOR.$name;

        $this->convertImageToWebp($file->getPathname(), $path, 2400);

        return [
            'file_name' => $name,
            'file_path' => 'uploads/events/'.$safe.'/'.$name,
        ];
    }

    /** Stay page sections (A Day at Paciano, Your Escape Awaits) — same public/uploads layout as events. */
    public function storeStayPageImage(UploadedFile $file, string $folder): array
    {
        $safe = preg_replace('/[^a-z0-9_-]/', '', strtolower($folder)) ?: 'misc';
        $dir = $this->uploadDirectory('stay-page', $safe);

        $name = $this->uniqueName('stay_'.$safe, 'webp');
        $path = $dir.DIRECTORY_SEPARATOR.$name;

        $this->convertImageToWebp($file->getPathname(), $path, 2400);

        return [
            'file_name' => $name,
            'file_path' => 'uploads/stay-page/'.$safe.'/'.$name,
        ];
    }

    /**
     * Import a reference asset from disk (e.g. legacy PACIANO static site) into uploads.
     *
     * @param  'banner'|'contact'|'home'|'gallery'|'events'  $scope
     * @return array{file_name: string, file_path: string}|null
     */
    public function importLocalImage(
        string $sourcePath,
        string $scope,
        string $folder = 'misc',
        int $maxWidth = 2400,
    ): ?array {
        if (! is_file($sourcePath) || ! is_readable($sourcePath)) {
            return null;
        }

        try {
            return match ($scope) {
                'banner' => $this->ingestLocalImage(
                    $sourcePath,
                    ['banner', 'images'],
                    'banner',
                    2400,
                    $maxWidth,
                ),
                'contact' => $this->ingestLocalImage(
                    $sourcePath,
                    ['contact', 'images'],
                    'contact',
                    2400,
                    $maxWidth,
                ),
                'home' => $this->ingestLocalImage(
                    $sourcePath,
                    ['home', preg_replace('/[^a-z0-9_-]/', '', strtolower($folder)) ?: 'misc'],
                    'home_'.(preg_replace('/[^a-z0-9_-]/', '', strtolower($folder)) ?: 'misc'),
                    2400,
                    $maxWidth,
                ),
                'gallery' => $this->ingestLocalImage(
                    $sourcePath,
                    ['gallery', preg_replace('/[^a-z0-9_-]/', '', strtolower($folder)) ?: 'misc'],
                    'gallery_'.(preg_replace('/[^a-z0-9_-]/', '', strtolower($folder)) ?: 'misc'),
                    2560,
                    $maxWidth,
                ),
                'events' => $this->ingestLocalImage(
                    $sourcePath,
                    ['events', preg_replace('/[^a-z0-9_-]/', '', strtolower($folder)) ?: 'misc'],
                    'events_'.(preg_replace('/[^a-z0-9_-]/', '', strtolower($folder)) ?: 'misc'),
                    2400,
                    $maxWidth,
                ),
                default => null,
            };
        } catch (\Throwable) {
            return null;
        }
    }

    /**
     * @return array{file_name: string, file_path: string}|null
     */
    public function importLocalContactVideo(string $sourcePath): ?array
    {
        if (! is_file($sourcePath) || ! is_readable($sourcePath)) {
            return null;
        }

        try {
            $file = new UploadedFile(
                $sourcePath,
                basename($sourcePath),
                null,
                null,
                true,
            );

            return $this->storeContactPageVideo($file);
        } catch (\Throwable) {
            $dir = $this->ensureContactVideoDirectory();
            $ext = strtolower(pathinfo($sourcePath, PATHINFO_EXTENSION) ?: 'mp4');
            $name = $this->uniqueName('contact_vid', $ext);
            $dest = rtrim($dir, DIRECTORY_SEPARATOR).DIRECTORY_SEPARATOR.$name;
            if (! @copy($sourcePath, $dest)) {
                return null;
            }

            return [
                'file_name' => $name,
                'file_path' => 'media/contact-video/'.$name,
            ];
        }
    }

    /**
     * @param  list<string>  $dirSegments  Path segments under public/uploads
     * @return array{file_name: string, file_path: string}
     */
    private function ingestLocalImage(
        string $sourcePath,
        array $dirSegments,
        string $namePrefix,
        int $defaultMaxWidth,
        int $maxWidth,
    ): array {
        $dir = $this->uploadDirectory(...$dirSegments);
        $name = $this->uniqueName($namePrefix, 'webp');
        $path = $dir.DIRECTORY_SEPARATOR.$name;

        $this->convertImageToWebp($sourcePath, $path, $maxWidth > 0 ? $maxWidth : $defaultMaxWidth);

        $relative = 'uploads/'.implode('/', array_map(
            static fn (string $part) => trim(str_replace(['\\', '..'], '', $part), '/'),
            $dirSegments,
        )).'/'.$name;

        return [
            'file_name' => $name,
            'file_path' => $relative,
        ];
    }

    public function deletePublicFile(?string $relativePath): void
    {
        if (! $relativePath) {
            return;
        }

        $path = ltrim(str_replace('\\', '/', $relativePath), '/');

        if (str_starts_with($path, 'media/hero-videos/')) {
            $root = config('filesystems.disks.hero_videos.root');
            if (! is_string($root) || trim($root) === '') {
                $root = dirname(base_path()).DIRECTORY_SEPARATOR.'media'.DIRECTORY_SEPARATOR.'hero-videos';
            }
            $name = basename($path);
            $full = rtrim($root, DIRECTORY_SEPARATOR).DIRECTORY_SEPARATOR.$name;
            if (is_file($full)) {
                @unlink($full);
            }

            return;
        }

        if (str_starts_with($path, 'media/contact-video/')) {
            $root = config('filesystems.disks.contact_videos.root');
            if (! is_string($root) || trim($root) === '') {
                $root = dirname(base_path()).DIRECTORY_SEPARATOR.'media'.DIRECTORY_SEPARATOR.'contact-video';
            }
            $name = basename($path);
            $full = rtrim($root, DIRECTORY_SEPARATOR).DIRECTORY_SEPARATOR.$name;
            if (is_file($full)) {
                @unlink($full);
            }

            return;
        }

        $full = public_path(str_replace(['/', '\\'], DIRECTORY_SEPARATOR, $path));
        if (is_file($full)) {
            @unlink($full);
        }
    }

    public function publicUrl(?string $relativePath): ?string
    {
        if (! $relativePath) {
            return null;
        }

        $path = ltrim(
            str_replace('\\', '/', $relativePath),
            '/'
        );

        if (str_starts_with($path, 'media/hero-videos/')) {
            $direct = $this->directBundledMediaUrl('hero_videos', $path);
            if ($direct !== null) {
                return $direct;
            }

            $site = $this->bundledSiteMediaUrl('media/hero-videos', basename($path));
            if ($site !== null) {
                return $site;
            }

            return $this->apiBundledMediaUrl('media/hero-videos', basename($path));
        }

        if (str_starts_with($path, 'media/contact-video/')) {
            $direct = $this->directBundledMediaUrl('contact_videos', $path);
            if ($direct !== null) {
                return $direct;
            }

            $site = $this->bundledSiteMediaUrl('media/contact-video', basename($path));
            if ($site !== null) {
                return $site;
            }

            return $this->apiBundledMediaUrl('media/contact-video', basename($path));
        }

        if (str_starts_with($path, 'media/contact/')) {
            return $this->resolveMediaBaseUrl().'/'.$path;
        }

        // Keep the existing logic below this point unchanged.
        $base = $this->resolveMediaBaseUrl();

        return $base.'/'.$path;
    }

    /**
     * Public CDN/docroot URL when configured and not a broken local dev default.
     */
    private function directBundledMediaUrl(string $diskKey, string $path): ?string
    {
        $configured = config("filesystems.disks.{$diskKey}.url");
        $base = is_string($configured) ? trim($configured) : '';
        if ($base === '') {
            return null;
        }

        if (preg_match('#^(https?://)(localhost|127\.0\.0\.1)(:\d+)?#i', $base)) {
            return null;
        }

        return rtrim($base, '/').'/'.rawurlencode(basename($path));
    }

    /**
     * Site-origin URL for bundled media (no Laravel stream route).
     */
    private function bundledSiteMediaUrl(string $folder, string $filename): ?string
    {
        $frontend = trim((string) config('app.frontend_url'));
        if ($frontend === '' || preg_match('#^(https?://)(localhost|127\.0\.0\.1)(:\d+)?#i', $frontend)) {
            return null;
        }

        return rtrim($frontend, '/').'/'.trim($folder, '/').'/'.rawurlencode($filename);
    }

    private function apiBundledMediaUrl(string $folder, string $filename): string
    {
        $base = rtrim((string) config('app.url'), '/');
        $encoded = rawurlencode($filename);

        // APP_URL is often `https://site.com/api` — do not produce `/api/api/media/...`
        if (preg_match('#/api$#i', $base)) {
            return $base.'/'.$folder.'/'.$encoded;
        }

        return $base.'/api/'.$folder.'/'.$encoded;
    }

    private function resolveMediaBaseUrl(): string
    {
        $base = rtrim((string) config('app.media_url', config('app.url')), '/');

        // Common misconfig: API prefix used as media base → /api/uploads/... (404)
        if (preg_match('#/api/?$#', $base)) {
            return (string) preg_replace('#/api/?$#', '/backend/public', $base);
        }

        $host = parse_url($base, PHP_URL_HOST) ?? '';
        $path = parse_url($base, PHP_URL_PATH) ?? '';
        $isLocal = $host === '' || preg_match('#^(localhost|127\.0\.0\.1)$#i', $host)|| preg_match('#\.paciano\.com$#i', $host);

        if (! $isLocal && ($path === '' || $path === '/')) {
            return $base.'/backend/public';
        }

        if (str_ends_with($base, '/backend')) {
            return $base.'/public';
        }

        return $base;
    }

    private function uniqueName(string $prefix, string $extension): string
    {
        return $prefix.'_'.now()->format('YmdHis').'_'.Str::lower(Str::random(10)).'.'.ltrim($extension, '.');
    }

    /**
     * Resolve public/uploads/... and create the full path if missing.
     *
     * @param  string  ...$segments  Path under public/uploads (e.g. "banner", "images")
     */
    private function uploadDirectory(string ...$segments): string
    {
        $relative = 'uploads/'.implode('/', array_map(
            static fn (string $part) => trim(str_replace(['\\', '..'], '', $part), '/'),
            $segments,
        ));

        $dir = public_path(str_replace('/', DIRECTORY_SEPARATOR, $relative));
        $this->ensureDir($dir);

        return $dir;
    }

    private function ensureDir(string $dir): void
    {
        $created = false;

        if (! is_dir($dir)) {
            try {
                File::ensureDirectoryExists($dir, self::UPLOAD_DIR_MODE, true);
                $created = true;
            } catch (\Throwable $e) {
                throw new RuntimeException(
                    'Could not create upload folder: '.$dir,
                    0,
                    $e,
                );
            }
        }

        if ($created) {
            @chmod($dir, self::UPLOAD_DIR_MODE);
        }

        if (! is_dir($dir) || ! is_writable($dir)) {
            throw new RuntimeException('Upload folder is not writable: '.$dir);
        }
    }

    private function convertImageToWebp(string $source, string $dest, int $maxWidth): void
    {
        if (! function_exists('imagewebp')) {
            throw new RuntimeException('GD WebP support is required for image uploads.');
        }

        [$width, $height, $type] = @getimagesize($source) ?: [0, 0, 0];
        if ($width < 1 || $height < 1) {
            throw new RuntimeException('Invalid image file.');
        }

        $src = match ($type) {
            IMAGETYPE_JPEG => @imagecreatefromjpeg($source),
            IMAGETYPE_PNG => @imagecreatefrompng($source),
            IMAGETYPE_WEBP => @imagecreatefromwebp($source),
            default => false,
        };

        if ($src === false) {
            throw new RuntimeException('Unsupported image format.');
        }

        if ($width > $maxWidth) {
            $newW = $maxWidth;
            $newH = (int) round($height * ($maxWidth / $width));
            $resized = imagecreatetruecolor($newW, $newH);
            imagealphablending($resized, true);
            imagesavealpha($resized, true);
            imagecopyresampled($resized, $src, 0, 0, 0, 0, $newW, $newH, $width, $height);
            imagedestroy($src);
            $src = $resized;
        }

        $qualityStart = (int) config('media_upload.webp_quality_start', 84);
        $qualityMin = (int) config('media_upload.webp_quality_min', 68);
        $qualityStart = max($qualityMin, min(100, $qualityStart));

        $written = false;
        for ($quality = $qualityStart; $quality >= $qualityMin; $quality -= 4) {
            if (! imagewebp($src, $dest, $quality)) {
                continue;
            }
            $written = true;
            if (! is_file($dest)) {
                break;
            }
            $size = (int) filesize($dest);
            if ($size <= 900 * 1024 || $quality <= $qualityMin) {
                break;
            }
        }

        imagedestroy($src);

        if (! $written || ! is_file($dest)) {
            throw new RuntimeException('Could not write WebP image.');
        }
    }

    private function resolveFfmpegBinary(): ?string
    {
        if ($this->ffmpegLookupDone) {
            return $this->resolvedFfmpegBinary;
        }

        $this->ffmpegLookupDone = true;

        if (! $this->execIsAllowed()) {
            return null;
        }

        $candidates = array_values(array_filter([
            env('FFMPEG_PATH'),
            env('FFMPEG_BINARY'),
            'ffmpeg',
            '/usr/bin/ffmpeg',
            '/usr/local/bin/ffmpeg',
        ]));

        foreach ($candidates as $binary) {
            if ($this->ffmpegBinaryWorks((string) $binary)) {
                $this->resolvedFfmpegBinary = (string) $binary;

                return $this->resolvedFfmpegBinary;
            }
        }

        return null;
    }

    private function ffmpegBinaryWorks(string $binary): bool
    {
        if ($binary === '' || ! $this->execIsAllowed()) {
            return false;
        }

        if (str_contains($binary, '/') && ! is_executable($binary)) {
            return false;
        }

        $out = [];
        $code = 1;
        @\exec(\escapeshellarg($binary).' -version 2>&1', $out, $code);

        return $code === 0;
    }

    private function execIsAllowed(): bool
    {
        if (! \function_exists('exec')) {
            return false;
        }

        $disabled = \ini_get('disable_functions');
        if (! is_string($disabled) || $disabled === '') {
            return true;
        }

        $list = array_map('strtolower', array_map('trim', explode(',', $disabled)));

        return ! in_array('exec', $list, true);
    }

    /**
     * @param  list<string>  $command
     */
    private function runFfmpeg(array $command): void
    {
        if (! $this->execIsAllowed()) {
            throw new RuntimeException('Video compression is not available (PHP exec is disabled on this server).');
        }

        $escaped = array_map(static fn (string $part) => \escapeshellarg($part), $command);
        $line = implode(' ', $escaped);
        $out = [];
        $code = 1;
        $dest = $command[array_key_last($command)] ?? null;
        if (is_string($dest) && $dest !== '') {
            $this->ensureDir(dirname($dest));
        }

        @\exec($line.' 2>&1', $out, $code);
        if ($code !== 0) {
            $detail = trim(implode("\n", array_slice($out, -3)));
            $suffix = $detail !== '' ? ' '.$detail : '';
            throw new RuntimeException(
                'Video compression failed on the server.'.$suffix.' Set FFMPEG_PATH in backend .env or upload a smaller MP4.',
            );
        }
    }

    // new code by Moumita

    /**
     * Upload single or multiple images dynamically.
     *
     * @param UploadedFile|array<int, UploadedFile> $files
     * @return array<int, array{file_name: string, file_path: string}>
     */
    public function uploadImages(
        UploadedFile|array $files,
        string $folder,
        string $subFolder = '',
        int $maxWidth = 2400,
        string $prefix = ''
    ): array {
        // Convert single image into an array
        $files = $files instanceof UploadedFile ? [$files] : $files;

        $safeFolder = preg_replace(
            '/[^a-z0-9_-]/',
            '',
            strtolower(trim($folder))
        );

        if ($safeFolder === '') {
            throw new RuntimeException('Invalid upload folder.');
        }

        $safeSubFolder = preg_replace(
            '/[^a-z0-9_-]/',
            '',
            strtolower(trim($subFolder))
        );

        $segments = array_filter([
            $safeFolder,
            $safeSubFolder,
        ], fn ($value) => $value !== '');

        $dir = $this->uploadDirectory(...$segments);

        $maxWidth = max(1, $maxWidth);

        $filePrefix = preg_replace(
            '/[^a-z0-9_-]/',
            '',
            strtolower(trim($prefix))
        ) ?: $safeFolder;

        $uploadedImages = [];

        foreach ($files as $file) {
            if (! $file instanceof UploadedFile || ! $file->isValid()) {
                throw new RuntimeException('Invalid image upload.');
            }

            $name = $this->uniqueName($filePrefix, 'webp');

            $path = $dir . DIRECTORY_SEPARATOR . $name;

            $this->convertImageToWebp(
                $file->getPathname(),
                $path,
                $maxWidth
            );

            $uploadedImages[] = [
                'file_name' => $name,
                'file_path' => 'uploads/'
                    . implode('/', $segments)
                    . '/'
                    . $name,
            ];
        }

        return $uploadedImages;
    }


}
