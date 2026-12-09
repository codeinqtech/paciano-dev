<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\StayPageDay;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class StayPageDayController extends Controller
{
    /**
     * Get A Day at Paciano content
     * Used by both Admin and Public APIs.
     */
    public function index()
    {
        $section = StayPageDay::with('images')->first();

        if (!$section) {
            return response()->json([
                'data' => null,
                'message' => 'Content not found',
            ]);
        }

        return response()->json([
            'data' => [
                'id' => $section->id,
                'title' => $section->title,
                'title_two' => $section->title_two,
                'description' => $section->description,

                'img_gallery' => $section->images->map(function ($image) {
                    return [
                        'id' => $image->id,
                        'url' => Storage::disk('public')->url($image->image),
                        'sort_order' => $image->sort_order,
                        'time' => $image->time,
                        'description' => $image->description,
                    ];
                })->values(),
            ],
        ]);
    }

    /**
     * Create / Update A Day at Paciano content
     */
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

        if (!is_array($galleryMeta)) {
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

            if (!$section) {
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

            // Update the four fixed image slots
            for ($slot = 1; $slot <= 4; $slot++) {

                $meta = collect($galleryMeta)->firstWhere(
                    'sort_order',
                    $slot
                );

                if (!$meta) {
                    continue;
                }

                $image = $section->images()
                    ->where('sort_order', $slot)
                    ->first();

                $file = $request->file("img_gallery.$slot");

                // No existing image and no new file:
                // Nothing to save for this slot.
                if (!$image && !$file) {
                    continue;
                }

                $imageData = [
                    'time' => $meta['time'] ?? null,
                    'description' => $meta['description'] ?? null,
                ];

                // Replace existing physical image if a new file is uploaded.
                if ($file) {
                    $path = $file->store(
                        'stay-page/day',
                        'public'
                    );

                    if ($image && $image->image) {
                        Storage::disk('public')->delete(
                            $image->image
                        );
                    }

                    $imageData['image'] = $path;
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

            'data' => [
                'id' => $section->id,
                'title' => $section->title,
                'title_two' => $section->title_two,
                'description' => $section->description,

                'img_gallery' => $section->images->map(function ($image) {
                    return [
                        'id' => $image->id,
                        'url' => Storage::disk('public')->url($image->image),
                        'sort_order' => $image->sort_order,
                        'time' => $image->time,
                        'description' => $image->description,
                    ];
                })->values(),
            ],
        ], 200);
    }
}
