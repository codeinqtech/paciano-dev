<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\StayPageEscape;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class StayPageEscapeController extends Controller
{
    public function index()
    {
        $escape = StayPageEscape::first();

        if (!$escape) {
            return response()->json([
                'data' => null,
                'message' => 'Content not found',
            ]);
        }

        return response()->json([
            'data' => [
                'id' => $escape->id,
                'title1' => $escape->title_one,
                'title2' => $escape->title_two,
                'description' => $escape->description,
                'background_image' => $escape->background_image
                    ? Storage::disk('public')->url($escape->background_image)
                    : null,
            ],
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
            // Delete previous image when replacing it
            if (
                $escape->background_image &&
                Storage::disk('public')->exists($escape->background_image)
            ) {
                Storage::disk('public')->delete($escape->background_image);
            }

            $escape->background_image = $request
                ->file('backgroundImage')
                ->store('stay-page/escape', 'public');
        }

        $escape->save();

        return response()->json([
            'message' => 'Your Escape Awaits saved successfully',
            'data' => [
                'id' => $escape->id,
                'title1' => $escape->title_one,
                'title2' => $escape->title_two,
                'description' => $escape->description,
                'background_image' => $escape->background_image
                    ? Storage::disk('public')->url($escape->background_image)
                    : null,
            ],
        ]);
    }
}