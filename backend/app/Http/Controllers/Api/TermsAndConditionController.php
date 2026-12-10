<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\TermsAndCondition;
use App\Models\TermsAndConditionSection;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use App\Services\HomeMediaService;

class TermsAndConditionController extends Controller
{
    /**
     * Get Terms & Conditions content
     */
    public function __construct(
        private HomeMediaService $homeMediaService
    ) {}

    public function index()
    {
        $terms = TermsAndCondition::with([
            'sections' => function ($query) {
                $query->orderBy('sort_order')
                    ->orderBy('id');
            }
        ])->find(1);

        if (! $terms) {
            return response()->json([
                'message' => 'Terms & Conditions content not found.',
                'data' => null,
            ], 200);
        }

        return response()->json([
            'message' => 'Terms & Conditions fetched successfully.',
            'data' => $this->formatTermsPayload($terms),
        ], 200);
    }

    private function formatTermsPayload(TermsAndCondition $terms): array
    {
        $terms->loadMissing([
            'sections' => function ($query) {
                $query->orderBy('sort_order')->orderBy('id');
            },
        ]);

        $data = $terms->toArray();

        $data['banner_url'] = $terms->banner
            ? (
                str_starts_with($terms->banner, 'uploads/')
                    ? $this->homeMediaService->publicUrl($terms->banner)
                    : Storage::disk('public')->url($terms->banner)
            )
            : null;

        return $data;
    }

    /**
     * Save General Content and Sections
     */
    public function store(Request $request)
    {
        if ($request->has('contact_email') && trim((string) $request->input('contact_email')) === '') {
            $request->merge(['contact_email' => null]);
        }

        $validated = $request->validate([
            'banner' => [
                'nullable',
                'image',
                'mimes:jpeg,png,jpg,webp',
                'max:5120',
            ],

            'remove_banner' => [
                'nullable',
                'boolean',
            ],

            'content' => [
                'nullable',
                'string',
            ],

            'last_updated' => [
                'nullable',
                'string',
                'max:120',
            ],

            'contact_help_text' => [
                'nullable',
                'string',
                'max:20000',
            ],

            'contact_email' => [
                'nullable',
                'string',
                'email',
                'max:190',
            ],

            'sections' => [
                'sometimes',
                'array',
            ],

            'sections.*.id' => [
                'nullable',
                'integer',
            ],

            'sections.*.icon' => [
                'nullable',
                'string',
                'max:100',
            ],

            'sections.*.label' => [
                'required',
                'string',
                'max:255',
            ],

            'sections.*.content' => [
                'nullable',
                'string',
            ],

            'sections.*.is_active' => [
                'required',
                'boolean',
            ],

            'sections.*.sort_order' => [
                'nullable',
                'integer',
                'min:0',
            ],
        ]);

        try {
            $terms = TermsAndCondition::find(1);

            $oldBanner = $terms?->banner;
            $newBanner = null;

            // Upload new banner using HomeMediaService
            if ($request->hasFile('banner')) {
                $uploadedImages = $this->homeMediaService->uploadImages(
                    $request->file('banner'),
                    'terms-and-conditions',
                    '',
                    2400,
                    'terms_conditions_banner'
                );

                $newBanner = $uploadedImages[0]['file_path'] ?? null;

                if (!$newBanner) {
                    throw new \RuntimeException('Unable to upload Terms & Conditions banner.');
                }
            }

            DB::transaction(function () use (
                $validated,
                $newBanner,
                $oldBanner,
                &$terms
            ) {
                // Create or update singleton record
                $terms = TermsAndCondition::firstOrCreate(
                    ['id' => 1]
                );

                if (array_key_exists('content', $validated)) {
                    $terms->content = $validated['content'];
                }

                if (array_key_exists('last_updated', $validated)) {
                    $terms->last_updated = $validated['last_updated'];
                }

                if (array_key_exists('contact_help_text', $validated)) {
                    $terms->contact_help_text = $validated['contact_help_text'];
                }

                if (array_key_exists('contact_email', $validated)) {
                    $terms->contact_email = $validated['contact_email'];
                }

                if ($newBanner) {
                    $terms->banner = $newBanner;
                } elseif (!empty($validated['remove_banner'])) {
                    $terms->banner = null;
                }

                $terms->save();

                // Sync sections only when sections are submitted
                if (array_key_exists('sections', $validated)) {
                    $submittedIds = [];

                    foreach ($validated['sections'] as $index => $sectionData) {

                        $sectionId = $sectionData['id'] ?? null;

                        if ($sectionId) {
                            $section = $terms->sections()
                                ->findOrFail($sectionId);
                        } else {
                            $section = new TermsAndConditionSection();
                            $section->terms_and_condition_id = $terms->id;
                        }

                        $section->icon = $sectionData['icon'] ?? null;
                        $section->label = $sectionData['label'];
                        $section->content = $sectionData['content'] ?? null;
                        $section->is_active = $sectionData['is_active'];
                        $section->sort_order = $sectionData['sort_order']
                            ?? $index;

                        $section->save();

                        $submittedIds[] = $section->id;
                    }

                    // Remove sections deleted from frontend
                    $terms->sections()
                        ->whereNotIn('id', $submittedIds)
                        ->delete();
                }
            });

            // Delete previous banner after successful database update
            if (($newBanner || !empty($validated['remove_banner'])) &&
                $oldBanner &&
                $oldBanner !== $newBanner
            ) {
                if (str_starts_with($oldBanner, 'uploads/')) {
                    $this->homeMediaService->deletePublicFile($oldBanner);
                } else {
                    Storage::disk('public')->delete($oldBanner);
                }
            }

            return response()->json([
                'message' => 'Terms & Conditions saved successfully.',
                'data' => $this->formatTermsPayload($terms->fresh()),
            ], 200);

        } catch (\Throwable $e) {
            if (!empty($newBanner)) {
                $this->homeMediaService->deletePublicFile($newBanner);
            }

            report($e);

            return response()->json([
                'message' => 'Failed to save Terms & Conditions.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Update individual section
     */
    public function updateSection(Request $request, $id)
    {
        $validated = $request->validate([
            'icon' => ['nullable', 'string', 'max:100'],
            'label' => ['required', 'string', 'max:255'],
            'content' => ['nullable', 'string'],
            'is_active' => ['required', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $section = TermsAndConditionSection::findOrFail($id);

        $section->update($validated);

        return response()->json([
            'message' => 'Section updated successfully.',
            'data' => $section,
        ], 200);
    }

    /**
     * Delete individual section
     */
    public function destroySection($id)
    {
        $section = TermsAndConditionSection::findOrFail($id);

        $section->delete();

        return response()->json([
            'message' => 'Section deleted successfully.',
        ], 200);
    }
}