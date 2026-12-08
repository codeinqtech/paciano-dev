<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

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

        $root = config("filesystems.disks.{$diskKey}.root");
        if (! is_string($root) || trim($root) === '') {
            $root = $defaultRoot;
        }

        $full = rtrim($root, DIRECTORY_SEPARATOR).DIRECTORY_SEPARATOR.$safeName;

        if (! is_file($full) || ! is_readable($full)) {
            abort(404);
        }

        $mime = match (strtolower(pathinfo($safeName, PATHINFO_EXTENSION))) {
            'webm' => 'video/webm',
            'mov' => 'video/quicktime',
            default => 'video/mp4',
        };

        return response()->file($full, [
            'Content-Type' => $mime,
            'Accept-Ranges' => 'bytes',
            'Cache-Control' => 'public, max-age=3600',
        ]);
    }
}