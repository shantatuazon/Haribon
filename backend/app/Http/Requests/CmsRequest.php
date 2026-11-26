<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\CleansTextInput;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Base class for CMS form requests.
 *
 * - Authorization is already enforced by the auth:sanctum + admin middleware,
 *   but we check again here so a request can never slip through.
 * - On PUT/PATCH every field becomes "sometimes", so the dashboard can send
 *   partial updates (for example only { "status": "published" }).
 */
abstract class CmsRequest extends FormRequest
{
    use CleansTextInput;

    /** @var list<string> fields that are cleaned with strip_tags/trim */
    protected array $textFields = [];

    public function authorize(): bool
    {
        return (bool) $this->user()?->is_admin;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    abstract protected function baseRules(): array;

    public function rules(): array
    {
        $rules = $this->baseRules();

        if ($this->isMethod('PUT') || $this->isMethod('PATCH')) {
            // "sometimes|required" = may be left out, but cannot be emptied.
            foreach ($rules as $field => $fieldRules) {
                array_unshift($rules[$field], 'sometimes');
            }
        }

        return $rules;
    }

    protected function prepareForValidation(): void
    {
        $this->cleanText($this->textFields);
    }
}
