<?php

namespace App\Http\Requests\Concerns;

/**
 * Trims text fields and removes HTML tags before validation.
 * Content is plain text: React escapes it again when rendering.
 */
trait CleansTextInput
{
    /**
     * @param  list<string>  $fields
     */
    protected function cleanText(array $fields): void
    {
        $clean = [];
        foreach ($fields as $field) {
            if ($this->has($field) && is_string($this->input($field))) {
                $value = trim(strip_tags($this->input($field)));
                $clean[$field] = $value === '' ? null : $value;
            }
        }
        $this->merge($clean);
    }
}
