<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DiningHighlightItem;
use App\Models\DiningPage;
use App\Models\DiningSpaceItem;
use App\Models\User;
use App\Services\HomeMediaService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;

class DiningAdminController extends Controller
{
    public function show(Request $request)
    {
        $this->ensurePermission($request);

        if (! Schema::hasTable('dining_pages')) {
            return response()->json(['success' => true, 'data' => null]);
        }

        $page = DiningPage::singleton()->toPublicArray();

        $highlights = DiningHighlightItem::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (DiningHighlightItem $i) => array_merge($i->toPublicArray(), [
                'is_active' => (bool) $i->is_active,
            ]));

        $spaces = DiningSpaceItem::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (DiningSpaceItem $i) => array_merge($i->toPublicArray(), [
                'is_active' => (bool) $i->is_active,
            ]));

        return response()->json([
            'success' => true,
            'data' => [
                'page' => $page,
                'highlights' => $highlights,
                'spaces' => $spaces,
            ],
        ]);
    }

    public function updateHero(Request $request)
    {
        $this->ensurePermission($request);

        $data = $request->validate([
            'hero_eyebrow' => ['nullable', 'string', 'max:120'],
            'hero_title_main' => ['nullable', 'string', 'max:200'],
            'hero_title_accent' => ['nullable', 'string', 'max:200'],
            'hero_description' => ['nullable', 'string'],
        ]);

        $page = DiningPage::singleton();
        $page->fill($data);

        if ($request->hasFile('hero_banner')) {
            $stored = app(HomeMediaService::class)->storeGalleryImage(
                $request->file('hero_banner'),
                'dining',
            );
            $page->hero_banner_path = $stored['file_path'];
        }

        $page->save();

        return response()->json([
            'success' => true,
            'data' => $page->fresh()->toPublicArray(),
        ]);
    }

    public function updateFlavours(Request $request)
    {
        $this->ensurePermission($request);

        $data = $request->validate([
            'flavours_eyebrow' => ['nullable', 'string', 'max:120'],
            'flavours_title_main' => ['nullable', 'string', 'max:200'],
            'flavours_title_accent' => ['nullable', 'string', 'max:200'],
            'flavours_description' => ['nullable', 'string'],
            'spaces_heading' => ['nullable', 'string', 'max:200'],
            'spaces_subtitle' => ['nullable', 'string'],
        ]);

        $page = DiningPage::singleton();
        $page->fill($data);
        $page->save();

        return response()->json([
            'success' => true,
            'data' => $page->fresh()->toPublicArray(),
        ]);
    }

    public function updateHighlight(Request $request, int $id)
    {
        $this->ensurePermission($request);

        $item = DiningHighlightItem::query()->findOrFail($id);

        $data = $request->validate([
            'title' => ['sometimes', 'string', 'max:200'],
            'description' => ['nullable', 'string'],
            'icon_key' => ['nullable', 'string', 'max:64'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $item->fill($data);
        $item->save();

        return response()->json([
            'success' => true,
            'data' => array_merge($item->fresh()->toPublicArray(), [
                'is_active' => (bool) $item->is_active,
            ]),
        ]);
    }

    public function updateSpace(Request $request, int $id)
    {
        $this->ensurePermission($request);

        $item = DiningSpaceItem::query()->findOrFail($id);

        $data = $request->validate([
            'title' => ['sometimes', 'string', 'max:200'],
            'short_description' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
            'features' => ['nullable', 'string'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        if (isset($data['features']) && is_string($data['features'])) {
            $decoded = json_decode($data['features'], true);
            if (is_array($decoded)) {
                $data['features'] = $decoded;
            } else {
                unset($data['features']);
            }
        }

        $item->fill($data);

        if ($request->hasFile('image')) {
            $stored = app(HomeMediaService::class)->storeGalleryImage(
                $request->file('image'),
                'dining',
            );
            $item->image_path = $stored['file_path'];
        }

        $item->save();

        return response()->json([
            'success' => true,
            'data' => array_merge($item->fresh()->toPublicArray(), [
                'is_active' => (bool) $item->is_active,
            ]),
        ]);
    }

    private function ensurePermission(Request $request): void
    {
        /** @var User|null $user */
        $user = $request->user();
        if (! $user) {
            abort(401);
        }
        if (! $user->isSuperAdmin() && ! $user->hasMenuPermission('dining')) {
            abort(403, 'You do not have permission to manage dining content.');
        }
    }
}