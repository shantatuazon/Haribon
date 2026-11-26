<?php

namespace App\Models;

use App\Models\Concerns\HasPublicationStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Announcement extends Model
{
    use HasPublicationStatus {
        scopePublished as protected scopeStatusPublished;
    }

    protected $fillable = ['title', 'content', 'media_id', 'status', 'published_at'];

    protected function casts(): array
    {
        return ['published_at' => 'datetime', 'media_id' => 'integer'];
    }

    /**
     * Published AND the publication date has been reached.
     */
    public function scopePublished(Builder $query): Builder
    {
        return $this->scopeStatusPublished($query)
            ->where(fn (Builder $q) => $q->whereNull('published_at')->orWhere('published_at', '<=', now()));
    }

    public function media(): BelongsTo
    {
        return $this->belongsTo(Media::class);
    }
}
