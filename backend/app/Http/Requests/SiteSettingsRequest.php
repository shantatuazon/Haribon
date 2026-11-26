<?php

namespace App\Http\Requests;

use App\Models\SiteSetting;
use App\Rules\SafeLink;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Body: { "settings": { "org_name": "...", "contact_email": "..." } }
 * Only keys that already exist in site_settings can be updated.
 */
class SiteSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->is_admin;
    }

    protected function prepareForValidation(): void
    {
        $settings = $this->input('settings');
        if (is_array($settings)) {
            $this->merge(['settings' => array_map(
                fn ($v) => is_string($v) ? trim(strip_tags($v)) : $v,
                $settings
            )]);
        }
    }

    public function rules(): array
    {
        $rules = ['settings' => ['required', 'array']];

        $types = SiteSetting::query()->pluck('type', 'setting_key');
        foreach ($types as $key => $type) {
            $rules["settings.$key"] = match ($type) {
                'email' => ['nullable', 'email', 'max:255'],
                'url' => ['nullable', 'string', 'max:255', new SafeLink],
                'textarea' => ['nullable', 'string', 'max:2000'],
                default => ['nullable', 'string', 'max:255'],
            };
        }

        return $rules;
    }

    /**
     * @return array<string, string|null>
     */
    public function knownSettings(): array
    {
        $known = SiteSetting::query()->pluck('setting_key')->all();

        return array_intersect_key($this->validated('settings'), array_flip($known));
    }
}
