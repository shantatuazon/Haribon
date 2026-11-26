<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;

class SiteSettingController extends Controller
{
    /**
     * Public settings as { data: { org_name: "...", contact_email: "..." } }.
     */
    public function index(): JsonResponse
    {
        return response()->json(['data' => SiteSetting::asKeyValue()]);
    }
}
