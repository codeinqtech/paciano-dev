<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DiningHighlightItem;
use App\Models\DiningPage;
use App\Models\DiningSpaceItem;
use Illuminate\Support\Facades\Schema;

class DiningPublicController extends Controller
{
    public function content()
    {
        if (! Schema::hasTable('dining_pages')) {
            return response()->json(['success' => true, 'data' => null]);
        }

        $page = DiningPage::singleton()->toPublicArray();

        $highlights = DiningHighlightItem::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (DiningHighlightItem $i) => $i->toPublicArray());

        $spaces = DiningSpaceItem::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (DiningSpaceItem $i) => $i->toPublicArray());

        return response()->json([
            'success' => true,
            'data' => [
                'page' => $page,
                'highlights' => $highlights,
                'spaces' => $spaces,
            ],
        ]);
    }
}