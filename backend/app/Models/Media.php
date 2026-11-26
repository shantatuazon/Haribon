<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class Media extends Model
{
    protected $table = 'media';

    protected $fillable = ['filename', 'path', 'mime_type', 'size', 'alt_text'];

    protected $appends = ['url'];

    /**
     * Public URL of the image, e.g. http://localhost:8000/storage/media/abc.jpg
     */
    public function getUrlAttribute(): string
    {
        return Storage::disk('public')->url($this->path);
    }

    public function sections(): HasMany
    {
        return $this->hasMany(PageSection::class);
    }

    public function programs(): HasMany
    {
        return $this->hasMany(Program::class);
    }

    public function announcements(): HasMany
    {
        return $this->hasMany(Announcement::class);
    }
}
