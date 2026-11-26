<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rule;

class AnnouncementRequest extends CmsRequest
{
    protected array $textFields = ['title', 'content'];

    protected function baseRules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'content' => ['required', 'string', 'max:20000'],
            'media_id' => ['nullable', 'integer', 'exists:media,id'],
            'status' => ['required', Rule::in(config('cms.statuses'))],
            'published_at' => ['nullable', 'date'],
        ];
    }
}
