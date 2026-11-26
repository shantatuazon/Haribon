<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class MediaUploadRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->is_admin;
    }

    public function rules(): array
    {
        return [
            // "image" checks the real file contents; SVG is not allowed (it can contain scripts).
            'file' => [
                'required', 'file', 'image',
                'mimes:'.implode(',', config('cms.upload_mimes')),
                'max:'.config('cms.upload_max_kb'),
            ],
            'alt_text' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'file.image' => 'Please upload an image file.',
            'file.mimes' => 'Allowed image types: '.implode(', ', config('cms.upload_mimes')).'.',
            'file.max' => 'Images must be '.(config('cms.upload_max_kb') / 1024).' MB or smaller.',
        ];
    }
}
