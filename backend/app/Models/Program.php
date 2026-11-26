<?php

namespace App\Models;

use App\Models\Concerns\HasPublicationStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Program extends Model
{
    use HasPublicationStatus;

    protected $fillable = [
        'title', 'description', 'icon', 'items', 'media_id',
        'display_order', 'status', 'published_at',
    ];

    protected function casts(): array
    {
        return [
            'published_at' => 'datetime',
            'display_order' => 'integer',
            'media_id' => 'integer',
        ];
    }

    public function media(): BelongsTo
    {
        return $this->belongsTo(Media::class);
    }

    /**
     * The "items" column stores one program name per line.
     *
     * @return list<string>
     */
    public function itemList(): array
    {
        return array_values(array_filter(array_map('trim', preg_split('/\R/', (string) $this->items))));
    }
}
