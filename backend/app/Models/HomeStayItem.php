<?php

namespace App\Models;

use App\Services\HomeMediaService;
use Illuminate\Database\Eloquent\Model;

class HomeStayItem extends Model
{
    protected $table = 'home_stay_items';

    protected $fillable = [
        'slug',
        'menu_label',
        'button_descriptor',
        'title',
        'photo_label',
        'description',
        'detail_paragraph_1',
        'detail_paragraph_2',

        'photo_1_name',
        'photo_1_path',
        'photo_2_name',
        'photo_2_path',
        'photo_3_name',
        'photo_3_path',
        'photo_4_name',
        'photo_4_path',
        'photo_5_name',
        'photo_5_path',

        'show_photo_1',
        'show_photo_2',
        'show_photo_3',
        'show_photo_4',
        'show_photo_5',

        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
            'is_active' => 'boolean',

            'show_photo_1' => 'boolean',
            'show_photo_2' => 'boolean',
            'show_photo_3' => 'boolean',
            'show_photo_4' => 'boolean',
            'show_photo_5' => 'boolean',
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
            'menu_label' => $this->menu_label,
            'button_descriptor' => $this->button_descriptor,
            'title' => $this->title,
            'photo_label' => $this->photo_label,
            'description' => $this->description,
            'detail_paragraph_1' => $this->detail_paragraph_1,
            'detail_paragraph_2' => $this->detail_paragraph_2,

            'photo_1_url' => $media->publicUrl($this->photo_1_path),
            'photo_2_url' => $media->publicUrl($this->photo_2_path),
            'photo_3_url' => $media->publicUrl($this->photo_3_path),
            'photo_4_url' => $media->publicUrl($this->photo_4_path),
            'photo_5_url' => $media->publicUrl($this->photo_5_path),

            'show_photo_1' => (bool) $this->show_photo_1,
            'show_photo_2' => (bool) $this->show_photo_2,
            'show_photo_3' => (bool) $this->show_photo_3,
            'show_photo_4' => (bool) $this->show_photo_4,
            'show_photo_5' => (bool) $this->show_photo_5,

            'sort_order' => $this->sort_order,
        ];
    }
}
