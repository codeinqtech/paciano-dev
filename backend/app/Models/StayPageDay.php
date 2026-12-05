<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StayPageDay extends Model
{
    protected $fillable = [
        'title',
        'title_two',
        'description',
    ];

    public function images(): HasMany
    {
        return $this->hasMany(StayPageDayImage::class)
            ->orderBy('sort_order');
    }
}
