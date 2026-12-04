<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TermsAndCondition extends Model
{
    protected $fillable = [
        'banner',
        'content',
    ];

    public function sections(): HasMany
    {
        return $this->hasMany(TermsAndConditionSection::class);
    }
}
