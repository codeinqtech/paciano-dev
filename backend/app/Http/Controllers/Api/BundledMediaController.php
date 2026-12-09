<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Throwable;

class BundledMediaController extends Controller
{
    public function contactVideo(string $filename): BinaryFileResponse
    {
        return $this->streamVideo('contact_videos', $filename, defaultContactVideoDiskRoot());
    }

    public function heroVideo(string $filename): BinaryFileResponse
    {
        return $this->streamVideo('hero_videos', $filename, defaultHeroVideoDiskRoot());
    }

    private function streamVideo(string $diskKey, string $filename, string $defaultRoot): BinaryFileResponse
    {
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

        foreach (array_values(array_unique($roots)) as $root) {
            $full = rtrim($root, DIRECTORY_SEPARATOR).DIRECTORY_SEPARATOR.$safeName;
            if (! is_file($full) || ! is_readable($full)) {
                continue;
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
            }
        }

        abort(404);
    }
}