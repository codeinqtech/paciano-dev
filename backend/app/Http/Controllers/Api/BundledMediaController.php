<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Throwable;

class BundledMediaController extends Controller
{
    public function contactVideo(string $filename): BinaryFileResponse|RedirectResponse
    {
        return $this->streamVideo('contact_videos', $filename, defaultContactVideoDiskRoot());
    }

    public function heroVideo(string $filename): BinaryFileResponse|RedirectResponse
    {
        return $this->streamVideo('hero_videos', $filename, defaultHeroVideoDiskRoot());
    }

    private function streamVideo(
        string $diskKey,
        string $filename,
        string $defaultRoot,
    ): BinaryFileResponse|RedirectResponse {
        $safeName = basename($filename);
        if ($safeName === '' || $safeName !== $filename) {
            abort(404);
        }

        $roots = [];
        $configured = config("filesystems.disks.{$diskKey}.root");
        if (is_string($configured) && trim($configured) !== '') {
            $roots[] = $configured;
        }
        $roots[] = $defaultRoot;

        if ($diskKey === 'contact_videos') {
            $roots[] = public_path('media'.DIRECTORY_SEPARATOR.'contact-video');
        } elseif ($diskKey === 'hero_videos') {
            $roots[] = public_path('media'.DIRECTORY_SEPARATOR.'hero-videos');
        }

        $mime = match (strtolower(pathinfo($safeName, PATHINFO_EXTENSION))) {
            'webm' => 'video/webm',
            'mov' => 'video/quicktime',
            default => 'video/mp4',
        };

        $headers = [
            'Content-Type' => $mime,
            'Accept-Ranges' => 'bytes',
            'Cache-Control' => 'public, max-age=3600',
        ];

        $staticUrl = $this->staticBundledUrl($diskKey, $safeName);

        foreach (array_values(array_unique($roots)) as $root) {
            $full = rtrim($root, DIRECTORY_SEPARATOR).DIRECTORY_SEPARATOR.$safeName;
            if (! is_file($full) || ! is_readable($full)) {
                continue;
            }

            if ($staticUrl !== null && $this->preferStaticBundledDelivery()) {
                return redirect($staticUrl, 302);
            }

            try {
                return response()->file($full, $headers);
            } catch (Throwable $e) {
                Log::warning('Bundled media stream failed', [
                    'disk' => $diskKey,
                    'file' => $safeName,
                    'path' => $full,
                    'error' => $e->getMessage(),
                ]);

                if ($staticUrl !== null) {
                    return redirect($staticUrl, 302);
                }
            }
        }

        abort(404);
    }

    private function staticBundledUrl(string $diskKey, string $safeName): ?string
    {
        $configured = config("filesystems.disks.{$diskKey}.url");
        $base = is_string($configured) ? trim($configured) : '';
        if ($base !== '' && ! $this->isLocalHttpOrigin($base)) {
            return rtrim($base, '/').'/'.rawurlencode($safeName);
        }

        $frontend = trim((string) config('app.frontend_url'));
        if ($frontend === '' || $this->isLocalHttpOrigin($frontend)) {
            return null;
        }

        $folder = $diskKey === 'contact_videos' ? 'media/contact-video' : 'media/hero-videos';

        return rtrim($frontend, '/').'/'.$folder.'/'.rawurlencode($safeName);
    }

    private function preferStaticBundledDelivery(): bool
    {
        $frontend = trim((string) config('app.frontend_url'));

        return $frontend !== '' && ! $this->isLocalHttpOrigin($frontend);
    }

    private function isLocalHttpOrigin(string $url): bool
    {
        return (bool) preg_match('#^(https?://)(localhost|127\.0\.0\.1)(:\d+)?#i', $url);
    }
}