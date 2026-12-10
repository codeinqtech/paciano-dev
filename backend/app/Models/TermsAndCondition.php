<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TermsAndCondition extends Model
{
    protected $fillable = [
        'banner',
        'content',
        'last_updated',
        'contact_help_text',
        'contact_email',
    ];

    public function sections(): HasMany
    {
        return $this->hasMany(TermsAndConditionSection::class);
    }
}
