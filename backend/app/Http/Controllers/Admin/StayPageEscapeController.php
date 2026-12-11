<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\StayPageEscape;
use App\Services\HomeMediaService;
use Illuminate\Http\Request;

class StayPageEscapeController extends Controller
{
    public function __construct(
        private HomeMediaService $media,
    ) {}

    public function index()
    {
        $escape = StayPageEscape::first();

        if (! $escape) {
            return response()->json([
                'data' => null,
                'message' => 'Content not found',
            ]);
        }

        return response()->json([
            'data' => $this->escapePayload($escape),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title1' => 'nullable|string|max:255',
            'title2' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'backgroundImage' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:10240',
        ]);

        $escape = StayPageEscape::first() ?? new StayPageEscape();

        $escape->title_one = $validated['title1'] ?? null;
        $escape->title_two = $validated['title2'] ?? null;
        $escape->description = $validated['description'] ?? null;

        if ($request->hasFile('backgroundImage')) {
            if ($escape->background_image) {
                $this->media->deletePublicFile(
                    $this->normalizeImagePath($escape->background_image)
                );
            }

            $stored = $this->media->storeStayPageImage(
                $request->file('backgroundImage'),
                'escape'
            );
            $escape->background_image = $stored['file_path'];
        }

        $escape->save();

        return response()->json([
            'message' => 'Your Escape Awaits saved successfully',
            'data' => $this->escapePayload($escape->fresh()),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function escapePayload(StayPageEscape $escape): array
    {
        return [
            'id' => $escape->id,
            'title1' => $escape->title_one,
            'title2' => $escape->title_two,
            'description' => $escape->description,
            'background_image' => $escape->background_image
                ? $this->media->publicUrl(
                    $this->normalizeImagePath($escape->background_image)
                )
                : null,
        ];
    }

    private function normalizeImagePath(string $path): string
    {
        $path = str_replace('\\', '/', trim($path));

        if (str_starts_with($path, 'uploads/')) {
            return $path;
        }

        if (str_starts_with($path, 'stay-page/')) {
            return 'uploads/'.$path;
        }

        return $path;
    }
}