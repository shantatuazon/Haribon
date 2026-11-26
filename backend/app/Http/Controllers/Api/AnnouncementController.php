<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\AnnouncementResource;
use App\Models\Announcement;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AnnouncementController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $announcements = Announcement::published()
            ->with('media')
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->paginate(10);

        return AnnouncementResource::collection($announcements);
    }

    public function show(int $id): AnnouncementResource
    {
        return new AnnouncementResource(Announcement::published()->with('media')->findOrFail($id));
    }
}
