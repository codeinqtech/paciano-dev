<?php

namespace App\Models;

use App\Services\HomeMediaService;
use Illuminate\Database\Eloquent\Model;

class HomeStaysSection extends Model
{
    protected $table = 'home_stays_sections';

    // protected $fillable = ['heading_main', 'heading_accent', 'intro_text'];
    protected $fillable = [
        'heading_main',
        'heading_accent',
        'intro_text',
        'hero_title_1',
        'hero_title_2',
        'hero_description',
        'hero_img',
    ];

    public static function singleton(): self
    {
        return static::query()->firstOrCreate([], []);
    }

    /**
     * @return array<string, mixed>
     */
    public function toPublicArray(): array
    {
        $media = app(HomeMediaService::class);

        return [
            'heading_main' => $this->heading_main,
            'heading_accent' => $this->heading_accent,
            'intro_text' => $this->intro_text,

            'hero_title_1' => $this->hero_title_1,
            'hero_title_2' => $this->hero_title_2,
            'hero_description' => $this->hero_description,

            'hero_img' => $this->hero_img,
            'hero_img_url' => $media->publicUrl($this->hero_img),
        ];
    }
}
