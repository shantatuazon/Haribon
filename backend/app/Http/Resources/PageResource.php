<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Page */
class PageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'status' => $this->status,
            'is_core' => $this->isCorePage(),
            'sections_count' => $this->whenCounted('sections'),
            'sections' => PageSectionResource::collection($this->whenLoaded('sections')),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
