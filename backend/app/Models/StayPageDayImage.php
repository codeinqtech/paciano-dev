<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StayPageDayImage extends Model
{
    protected $fillable = [
        'stay_page_day_id',
        'image',
        'sort_order',
        'time',
        'description',
    ];

    public function stayPageDay(): BelongsTo
    {
        return $this->belongsTo(StayPageDay::class);
    }
}