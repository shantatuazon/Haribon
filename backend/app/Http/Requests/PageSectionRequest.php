<?php

namespace App\Http\Requests;

use App\Rules\SafeLink;
use Illuminate\Validation\Rule;

class PageSectionRequest extends CmsRequest
{
    protected array $textFields = [
        'section_key', 'eyebrow', 'heading', 'body', 'cta_text', 'cta_link',
        'secondary_cta_text', 'secondary_cta_link',
    ];

    protected function baseRules(): array
    {
        // On create the page comes from the URL; on update from the section.
        $section = $this->route('section');
        $pageId = $section?->page_id ?? $this->route('page')?->id;

        return [
            'section_key' => [
                'required', 'string', 'max:60', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('page_sections', 'section_key')
                    ->where('page_id', $pageId)
                    ->ignore($section?->id),
            ],
            'eyebrow' => ['nullable', 'string', 'max:120'],
            'heading' => ['nullable', 'string', 'max:255'],
            'body' => ['nullable', 'string', 'max:10000'],
            'icon' => ['nullable', Rule::in(config('cms.icons'))],
            'media_id' => ['nullable', 'integer', 'exists:media,id'],
            'cta_text' => ['nullable', 'string', 'max:80'],
            'cta_link' => ['nullable', 'string', 'max:255', new SafeLink],
            'secondary_cta_text' => ['nullable', 'string', 'max:80'],
            'secondary_cta_link' => ['nullable', 'string', 'max:255', new SafeLink],
            'display_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'status' => ['nullable', Rule::in(config('cms.statuses'))],
        ];
    }

    public function messages(): array
    {
        return ['section_key.regex' => 'The section key may only contain lowercase letters, numbers and dashes (e.g. action-donate).'];
    }
}
