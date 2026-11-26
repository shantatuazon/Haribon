<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\Media;
use App\Models\Page;
use App\Models\PageSection;
use App\Models\Program;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function __invoke(): JsonResponse
    {
        return response()->json(['data' => [
            'pages' => Page::count(),
            'sections' => PageSection::count(),
            'published_sections' => PageSection::published()->count(),
            'programs' => Program::count(),
            'announcements' => Announcement::count(),
            'published_announcements' => Announcement::published()->count(),
            'media' => Media::count(),
            'settings' => SiteSetting::count(),
        ]]);
    }
}
