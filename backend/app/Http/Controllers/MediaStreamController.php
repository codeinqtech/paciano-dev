<?php

namespace App\Http\Controllers;

use App\Services\HomeMediaService;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class MediaStreamController extends Controller
{
    public function __construct(private HomeMediaService $media) {}

    public function contactVideo(string $filename): BinaryFileResponse
    {
        return $this->streamBasename('media/contact-video/', $filename, 'video/mp4');
    }

    public function heroVideo(string $filename): BinaryFileResponse
    {
        return $this->streamBasename('media/hero-videos/', $filename, 'video/mp4');
    }

    private function streamBasename(
        string $relativePrefix,
        string $filename,
        string $contentType,
    ): BinaryFileResponse {
        $safeName = basename($filename);
        if ($safeName === '' || ! preg_match('/^[A-Za-z0-9._-]+$/', $safeName)) {
            abort(404);
        }

        $full = $this->media->absolutePathForStoredMedia($relativePrefix.$safeName);
        if ($full === null) {
            abort(404);
        }

        return response()->file($full, [
            'Content-Type' => $contentType,
            'Accept-Ranges' => 'bytes',
            'Cache-Control' => 'public, max-age=3600',
        ]);
    }
}