<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\SiteSettingsRequest;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class SiteSettingController extends Controller
{
    /**
     * Full setting rows (with labels and input types) for the settings form.
     */
    public function index(): JsonResponse
    {
        $settings = SiteSetting::orderBy('display_order')->get(['id', 'setting_key', 'setting_value', 'label', 'type']);

        return response()->json(['data' => $settings]);
    }

    public function update(SiteSettingsRequest $request): JsonResponse
    {
        // One transaction: either every setting is saved or none is.
        DB::transaction(function () use ($request) {
            foreach ($request->knownSettings() as $key => $value) {
                SiteSetting::where('setting_key', $key)->update(['setting_value' => $value]);
            }
        });

        return response()->json([
            'data' => SiteSetting::orderBy('display_order')->get(['id', 'setting_key', 'setting_value', 'label', 'type']),
            'message' => 'Settings saved.',
        ]);
    }
}
