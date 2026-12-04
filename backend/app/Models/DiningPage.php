<?php

namespace App\Models;

use App\Services\HomeMediaService;
use Illuminate\Database\Eloquent\Model;

class DiningPage extends Model
{
    protected $table = 'dining_pages';

    protected $fillable = [
        'hero_eyebrow',
        'hero_title_main',
        'hero_title_accent',
        'hero_description',
        'hero_banner_path',
        'flavours_eyebrow',
        'flavours_title_main',
        'flavours_title_accent',
        'flavours_description',
        'spaces_heading',
        'spaces_subtitle',
    ];

    public static function singleton(): self
    {
        return static::query()->firstOrCreate(
            ['id' => 1],
            [
                'spaces_heading' => 'Our Dining Spaces',
            ],
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toPublicArray(): array
    {
        $media = app(HomeMediaService::class);

        return [
            'hero_eyebrow' => $this->hero_eyebrow,
            'hero_title_main' => $this->hero_title_main,
            'hero_title_accent' => $this->hero_title_accent,
            'hero_description' => $this->hero_description,
            'hero_banner_url' => $media->publicUrl($this->hero_banner_path),
            'flavours_eyebrow' => $this->flavours_eyebrow,
            'flavours_title_main' => $this->flavours_title_main,
            'flavours_title_accent' => $this->flavours_title_accent,
            'flavours_description' => $this->flavours_description,
            'spaces_heading' => $this->spaces_heading,
            'spaces_subtitle' => $this->spaces_subtitle,
        ];
    }
}