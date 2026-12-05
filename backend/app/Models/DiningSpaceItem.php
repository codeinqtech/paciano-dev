<?php

namespace App\Models;

use App\Services\HomeMediaService;
use Illuminate\Database\Eloquent\Model;

class DiningSpaceItem extends Model
{
    protected $table = 'dining_space_items';

    protected $fillable = [
        'slug',
        'title',
        'short_description',
        'description',
        'image_path',
        'features',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'features' => 'array',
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
            'slug' => $this->slug,
            'title' => $this->title,
            'short_description' => $this->short_description,
            'description' => $this->description,
            'image_url' => $media->publicUrl($this->image_path),
            'features' => $this->features ?? [],
            'sort_order' => $this->sort_order,
        ];
    }
}