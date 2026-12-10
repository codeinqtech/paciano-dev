<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PrivacyPolicy;
use App\Models\PrivacyPolicySection;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use App\Services\HomeMediaService;

class PrivacyPolicyController extends Controller
{
    /**
     * GET: /api/privacy-policy
     * Fetch Privacy Policy
     */
    public function __construct(
        private HomeMediaService $homeMediaService
    ) {}

    public function index()
    {
        $policy = PrivacyPolicy::with([
            'sections' => fn ($query) => $query->orderBy('sort_order')
        ])->first();

        return response()->json([
            'success' => true,
            'data' => $policy ? $this->formatPolicy($policy) : null,
        ]);
    }

    /**
     * POST: /api/privacy-policy
     * Create or update complete Privacy Policy
     */
    public function storePrivacyPolicy(Request $request)
    {
        $validated = $request->validate([
            'banner' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
            'remove_banner' => 'nullable|boolean',
            'banner_slogan' => 'nullable|string|max:255',
            'hero_eyebrow' => 'nullable|string|max:190',
            'hero_title' => 'nullable|string|max:190',
            'banner_description' => 'nullable|string|max:500',

            'introduction' => 'required|string',
            'last_updated' => 'nullable|date',
            'contact_email' => 'required|email|max:255',

            'sections_present' => 'required|boolean',
            'sections' => 'nullable|array',
            'sections.*.id' => 'nullable|integer',
            'sections.*.icon' => 'required|string|max:100',
            'sections.*.title' => 'required|string|max:255',
            'sections.*.description' => 'required|string',
            'sections.*.is_active' => 'required|boolean',
            'sections.*.sort_order' => 'required|integer|min:0',
        ]);

        $oldBanner = null;
        $newBanner = null;

        // Store uploaded image before database transaction.
        if ($request->hasFile('banner')) {
            $uploadedImages = $this->homeMediaService->uploadImages(
                $request->file('banner'),
                'privacy-policy',
                '',
                2400,
                'privacy_policy_banner'
            );

            $newBanner = $uploadedImages[0]['file_path'] ?? null;

            if (!$newBanner) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unable to upload banner image.',
                ], 500);
            }
        }

        try {
            $policy = DB::transaction(function () use (
                $request,
                $validated,
                $newBanner,
                &$oldBanner
            ) {
                // Lock existing policy record to avoid concurrent updates.
                $policy = PrivacyPolicy::query()
                    ->lockForUpdate()
                    ->first();

                if (!$policy) {
                    $policy = new PrivacyPolicy();
                }

                $oldBanner = $policy->banner;

                // Banner handling
                if ($newBanner) {
                    $policy->banner = $newBanner;
                } elseif ($request->boolean('remove_banner')) {
                    $policy->banner = null;
                    $policy->banner_description = null;
                }

                if ($request->has('banner_slogan')) {
                    $policy->banner_slogan = $validated['banner_slogan'];
                }

                if ($request->has('hero_eyebrow')) {
                    $policy->hero_eyebrow = $validated['hero_eyebrow'];
                }

                if ($request->has('hero_title')) {
                    $policy->hero_title = $validated['hero_title'];
                }

                // General information
                if ($newBanner) {
                    $policy->banner_description =
                        $validated['banner_description'] ?? null;
                } elseif ($request->boolean('remove_banner')) {
                    $policy->banner_description = null;
                } elseif ($request->has('banner_description')) {
                    $policy->banner_description =
                        $validated['banner_description'];
                }

                $policy->introduction = $validated['introduction'];
                $policy->last_updated = $validated['last_updated'] ?? null;
                $policy->contact_email = $validated['contact_email'];

                $policy->save();

                // Synchronize policy sections
                if ($request->boolean('sections_present')) {
                    $sections = $validated['sections'] ?? [];
                    $keptIds = [];

                    foreach ($sections as $section) {
                        $sectionId = $section['id'] ?? null;

                        $existingSection = null;

                        if ($sectionId) {
                            $existingSection = $policy->sections()
                                ->whereKey($sectionId)
                                ->first();

                            if (!$existingSection) {
                                throw ValidationException::withMessages([
                                    'sections' => [
                                        "Invalid section ID: {$sectionId}",
                                    ],
                                ]);
                            }
                        }

                        if ($existingSection) {
                            $existingSection->update([
                                'icon' => $section['icon'],
                                'title' => $section['title'],
                                'description' => $section['description'],
                                'is_active' => $section['is_active'],
                                'sort_order' => $section['sort_order'],
                            ]);

                            $savedSection = $existingSection;
                        } else {
                            $savedSection = $policy->sections()->create([
                                'icon' => $section['icon'],
                                'title' => $section['title'],
                                'description' => $section['description'],
                                'is_active' => $section['is_active'],
                                'sort_order' => $section['sort_order'],
                            ]);
                        }

                        $keptIds[] = $savedSection->id;
                    }

                    // Delete sections removed from Admin.
                    $deleteQuery = $policy->sections();

                    if (!empty($keptIds)) {
                        $deleteQuery->whereNotIn('id', $keptIds);
                    }

                    $deleteQuery->delete();
                }

                return $policy;
            });
        } catch (\Throwable $exception) {
            // Remove newly uploaded image if database operation fails.
            if ($newBanner) {
                $this->homeMediaService->deletePublicFile($newBanner);
            }
            throw $exception;
        }

        // Delete previous image only after successful database update.
        if (
            $oldBanner &&
            ($newBanner || $request->boolean('remove_banner')) &&
            $oldBanner !== $newBanner
        ) {
            if (str_starts_with($oldBanner, 'uploads/')) {
                $this->homeMediaService->deletePublicFile($oldBanner);
            } else {
                // Support previously uploaded legacy banners.
                Storage::disk('public')->delete($oldBanner);
            }
        }

        $policy->load([
            'sections' => fn ($query) => $query->orderBy('sort_order')
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Privacy Policy updated successfully.',
            'data' => $this->formatPolicy($policy),
        ]);
    }

    /**
     * PUT: /api/privacy-policy/sections/{id}
     * Update individual section
     */
    public function updatePrivacyPolicySection(Request $request, $id)
    {
        $validated = $request->validate([
            'icon' => 'sometimes|required|string|max:100',
            'title' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|required|string',
            'is_active' => 'sometimes|required|boolean',
            'sort_order' => 'sometimes|required|integer|min:0',
        ]);

        $policy = PrivacyPolicy::firstOrFail();

        $section = $policy->sections()
            ->whereKey($id)
            ->firstOrFail();

        $section->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Privacy Policy section updated successfully.',
            'data' => $section->fresh(),
        ]);
    }

    /**
     * DELETE: /api/privacy-policy/sections/{id}
     * Delete individual section
     */
    public function destroyPrivacyPolicySection($id)
    {
        $policy = PrivacyPolicy::firstOrFail();

        $section = $policy->sections()
            ->whereKey($id)
            ->firstOrFail();

        $section->delete();

        return response()->json([
            'success' => true,
            'message' => 'Privacy Policy section deleted successfully.',
        ]);
    }

    /**
     * Format API response
     */
    private function formatPolicy(PrivacyPolicy $policy): array
    {
        return [
            'id' => $policy->id,

            'banner' => $policy->banner,

            'banner_url' => $policy->banner
                ? (
                    str_starts_with($policy->banner, 'uploads/')
                        ? $this->homeMediaService->publicUrl($policy->banner)
                        : Storage::disk('public')->url($policy->banner)
                )
                : null,

            'banner_slogan' => $policy->banner_slogan,
            'hero_eyebrow' => $policy->hero_eyebrow,
            'hero_title' => $policy->hero_title,
            'banner_description' => $policy->banner_description,
            'introduction' => $policy->introduction,

            'last_updated' => $policy->last_updated
                ? $policy->last_updated->format('Y-m-d')
                : null,

            'contact_email' => $policy->contact_email,

            'sections' => $policy->sections
                ->sortBy('sort_order')
                ->values()
                ->map(function ($section) {
                    return [
                        'id' => $section->id,
                        'icon' => $section->icon,
                        'title' => $section->title,
                        'description' => $section->description,
                        'is_active' => (bool) $section->is_active,
                        'sort_order' => $section->sort_order,
                    ];
                }),
        ];
    }
}
