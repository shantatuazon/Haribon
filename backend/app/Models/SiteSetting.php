<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SiteSetting extends Model
{
    protected $fillable = ['setting_key', 'setting_value', 'label', 'type', 'display_order'];

    protected function casts(): array
    {
        return ['display_order' => 'integer'];
    }

    /**
     * All settings as a simple key => value array for the public website.
     *
     * @return array<string, string|null>
     */
    public static function asKeyValue(): array
    {
        return static::query()->orderBy('display_order')->pluck('setting_value', 'setting_key')->all();
    }
}
