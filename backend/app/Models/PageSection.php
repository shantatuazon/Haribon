<?php

namespace App\Models;

use App\Models\Concerns\HasPublicationStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PageSection extends Model
{
    use HasPublicationStatus;

    protected $fillable = [
        'section_key', 'eyebrow', 'heading', 'body', 'icon', 'media_id',
        'cta_text', 'cta_link', 'secondary_cta_text', 'secondary_cta_link',
        'display_order', 'status',
    ];

    protected function casts(): array
    {
        return ['display_order' => 'integer', 'media_id' => 'integer'];
    }

    public function page(): BelongsTo
    {
        return $this->belongsTo(Page::class);
    }

    public function media(): BelongsTo
    {
        return $this->belongsTo(Media::class);
    }
}
