<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\PageSection */
class PageSectionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'page_id' => $this->page_id,
            'section_key' => $this->section_key,
            'eyebrow' => $this->eyebrow,
            'heading' => $this->heading,
            'body' => $this->body,
            'icon' => $this->icon,
            'media_id' => $this->media_id,
            'image_url' => $this->media?->url,
            'cta_text' => $this->cta_text,
            'cta_link' => $this->cta_link,
            'secondary_cta_text' => $this->secondary_cta_text,
            'secondary_cta_link' => $this->secondary_cta_link,
            'display_order' => $this->display_order,
            'status' => $this->status,
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
