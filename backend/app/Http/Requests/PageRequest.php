<?php

namespace App\Http\Requests;

use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class PageRequest extends CmsRequest
{
    protected array $textFields = ['title', 'slug'];

    protected function prepareForValidation(): void
    {
        parent::prepareForValidation();

        // Build a slug from the title when none was given on create.
        if ($this->isMethod('POST') && ! $this->filled('slug') && $this->filled('title')) {
            $this->merge(['slug' => Str::slug($this->input('title'))]);
        }
    }

    protected function baseRules(): array
    {
        $page = $this->route('page');

        return [
            'title' => ['required', 'string', 'max:255'],
            'slug' => [
                'required', 'string', 'max:100', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('pages', 'slug')->ignore($page?->id),
            ],
            'status' => ['required', Rule::in(config('cms.statuses'))],
        ];
    }

    public function messages(): array
    {
        return ['slug.regex' => 'The slug may only contain lowercase letters, numbers and dashes.'];
    }
}
