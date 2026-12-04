<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TermsAndConditionSection extends Model
{
    protected $fillable = [
        'terms_and_condition_id',
        'icon',
        'label',
        'content',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'sort_order' => 'integer',
    ];

    public function termsAndCondition(): BelongsTo
    {
        return $this->belongsTo(TermsAndCondition::class);
    }
}
