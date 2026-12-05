<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\StayPageDay;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class StayPageDayController extends Controller
{
    /**
     * Get A Day at Paciano content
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
                    ];
                }),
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
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:5120',
            ],
        ]);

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

        // Append newly uploaded gallery images
        if ($request->hasFile('img_gallery')) {

            $lastOrder = $section->images()->max('sort_order') ?? 0;

            foreach ($request->file('img_gallery') as $index => $file) {

                $path = $file->store('stay-page/day', 'public');

                $section->images()->create([
                    'image' => $path,
                    'sort_order' => $lastOrder + $index + 1,
                ]);
            }
        }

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
                    ];
                }),
            ],
        ], 200);
    }
}
