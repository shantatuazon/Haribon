<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Builder;

/**
 * Shared "draft / published" behaviour for CMS content.
 */
trait HasPublicationStatus
{
    public const STATUS_DRAFT = 'draft';

    public const STATUS_PUBLISHED = 'published';

    /**
     * Only rows visitors are allowed to see.
     */
    public function scopePublished(Builder $query): Builder
    {
        return $query->where($this->getTable().'.status', self::STATUS_PUBLISHED);
    }

    public function isPublished(): bool
    {
        return $this->status === self::STATUS_PUBLISHED;
    }
}
