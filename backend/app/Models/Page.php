<?php

namespace App\Models;

use App\Models\Concerns\HasPublicationStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Page extends Model
{
    use HasPublicationStatus;

    protected $fillable = ['title', 'slug', 'status'];

    public function sections(): HasMany
    {
        return $this->hasMany(PageSection::class)->orderBy('display_order')->orderBy('id');
    }

    public function isCorePage(): bool
    {
        return in_array($this->slug, config('cms.core_pages'), true);
    }
}
