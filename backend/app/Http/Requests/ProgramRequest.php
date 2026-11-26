<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rule;

class ProgramRequest extends CmsRequest
{
    protected array $textFields = ['title', 'description', 'items'];

    protected function baseRules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:5000'],
            'icon' => ['nullable', Rule::in(config('cms.icons'))],
            'items' => ['nullable', 'string', 'max:5000'],
            'media_id' => ['nullable', 'integer', 'exists:media,id'],
            'display_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'status' => ['required', Rule::in(config('cms.statuses'))],
            'published_at' => ['nullable', 'date'],
        ];
    }
}
