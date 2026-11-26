<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/**
 * Accepts only links that are safe to put in an <a href>:
 *  - internal paths such as /donate (not //evil.com)
 *  - in-page anchors such as #pillars
 *  - http(s):// and mailto: links
 * Rejects javascript:, data: and other schemes.
 */
class SafeLink implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if ($value === null || $value === '') {
            return;
        }

        $value = (string) $value;
        $isInternal = str_starts_with($value, '/') && ! str_starts_with($value, '//');
        $isAnchor = (bool) preg_match('/^#[A-Za-z0-9_-]+$/', $value);
        $isWeb = (bool) preg_match('#^https?://#i', $value) && filter_var($value, FILTER_VALIDATE_URL);
        $isMail = (bool) preg_match('/^mailto:[^\s@]+@[^\s@]+$/i', $value);

        if (! ($isInternal || $isAnchor || $isWeb || $isMail)) {
            $fail('The :attribute must be a page path (/donate), an anchor (#pillars) or a full https:// link.');
        }
    }
}
