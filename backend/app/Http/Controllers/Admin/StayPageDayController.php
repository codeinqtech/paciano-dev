<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\StayPageDay;
use App\Services\HomeMediaService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StayPageDayController extends Controller
{
    public function __construct(
        private HomeMediaService $media,
    ) {}

    public function index()
    {
        $section = StayPageDay::with('images')->first();

        if (! $section) {
            return response()->json([
                'data' => null,
                'message' => 'Content not found',
            ]);
        }

        return response()->json([
            'data' => $this->sectionPayload($section),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => ['nullable', 'string', 'max:255'],
            'title_two' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],

            'img_gallery' => ['nullable', 'array'],
            'img_gallery.*' => [
                'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:5120',
            ],

            'gallery_meta' => ['nullable', 'json'],
        ]);

        $galleryMeta = json_decode(
            $request->input('gallery_meta', '[]'),
            true
        );

        if (! is_array($galleryMeta)) {
            return response()->json([
                'message' => 'Invalid gallery metadata.',
            ], 422);
        }

        $section = DB::transaction(function () use (
            $validated,
            $request,
            $galleryMeta
        ) {
            $section = StayPageDay::first();

            if (! $section) {
                $section = StayPageDay::create([
                    'title' => $validated['title'] ?? null,
                    'title_two' => $validated['title_two'] ?? null,
                    'description' => $validated['description'] ?? null,
                ]);
            } else {
                $section->update([
                    'title' => $validated['title'] ?? null,
                    'title_two' => $validated['title_two'] ?? null,
                    'description' => $validated['description'] ?? null,
                ]);
            }

            for ($slot = 1; $slot <= 4; $slot++) {
                $meta = collect($galleryMeta)->firstWhere(
                    'sort_order',
                    $slot
                );

                if (! $meta) {
                    continue;
                }

                $image = $section->images()
                    ->where('sort_order', $slot)
                    ->first();

                $file = $request->file("img_gallery.$slot");

                if (! $image && ! $file) {
                    continue;
                }

                $imageData = [
                    'time' => $meta['time'] ?? null,
                    'description' => $meta['description'] ?? null,
                ];

                if ($file) {
                    if ($image?->image) {
                        $this->media->deletePublicFile(
                            $this->normalizeImagePath($image->image)
                        );
                    }

                    $stored = $this->media->storeStayPageImage($file, 'day');
                    $imageData['image'] = $stored['file_path'];
                }

                $section->images()->updateOrCreate(
                    ['sort_order' => $slot],
                    $imageData
                );
            }

            return $section;
        });

        $section->load('images');

        return response()->json([
            'message' => 'A Day at Paciano saved successfully',
            'data' => $this->sectionPayload($section),
        ], 200);
    }

    /**
     * @return array<string, mixed>
     */
    private function sectionPayload(StayPageDay $section): array
    {
        return [
            'id' => $section->id,
            'title' => $section->title,
            'title_two' => $section->title_two,
            'description' => $section->description,
            'img_gallery' => $section->images->map(function ($image) {
                return [
                    'id' => $image->id,
                    'url' => $this->media->publicUrl(
                        $this->normalizeImagePath($image->image)
                    ),
                    'sort_order' => $image->sort_order,
                    'time' => $image->time,
                    'description' => $image->description,
                ];
            })->values(),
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