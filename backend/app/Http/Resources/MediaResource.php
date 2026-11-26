<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Media */
class MediaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'filename' => $this->filename,
            'url' => $this->url,
            'mime_type' => $this->mime_type,
            'size' => $this->size,
            'alt_text' => $this->alt_text,
            'usage_count' => $this->when(
                isset($this->sections_count),
                fn () => $this->sections_count + $this->programs_count + $this->announcements_count
            ),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
