<?php

namespace App\Models;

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
        return [
            'heading_main' => $this->heading_main,
            'heading_accent' => $this->heading_accent,
            'intro_text' => $this->intro_text,

            'hero_title_1' => $this->hero_title_1,
            'hero_title_2' => $this->hero_title_2,
            'hero_description' => $this->hero_description,

            // Original database path
            'hero_img' => $this->hero_img,

            // Full image URL for frontend
            'hero_img_url' => $this->hero_img
                ? url('/' . ltrim($this->hero_img, '/'))
                : null,
        ];
    }
}
