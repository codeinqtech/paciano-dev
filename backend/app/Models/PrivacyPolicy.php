<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PrivacyPolicy extends Model
{
    protected $fillable = [
        'banner',
        'banner_slogan',
        'hero_eyebrow',
        'hero_title',
        'banner_description',
        'introduction',
        'last_updated',
        'contact_email',
    ];

    protected $casts = [
        'last_updated' => 'date:Y-m-d',
    ];

    /**
     * Privacy Policy has many sections.
     */
    public function sections(): HasMany
    {
        return $this->hasMany(PrivacyPolicySection::class)
            ->orderBy('sort_order');
    }
}
