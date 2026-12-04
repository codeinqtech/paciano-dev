<?php

namespace App\Models;

use App\Services\HomeMediaService;
use Illuminate\Database\Eloquent\Model;

class EventsCategoryAdvantageImage extends Model
{
    protected $table = 'events_category_advantage_images';

    protected $fillable = [
        'category_slug',
        'title',
        'image_path',
        'show_on_landing',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'show_on_landing' => 'boolean',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toPublicArray(): array
    {
        $media = app(HomeMediaService::class);

        return [
            'id' => $this->id,
            'category_slug' => $this->category_slug,
            'title' => $this->title,
            'image_url' => $media->publicUrl($this->image_path),
            'show_on_landing' => (bool) $this->show_on_landing,
            'sort_order' => $this->sort_order,
        ];
    }
}