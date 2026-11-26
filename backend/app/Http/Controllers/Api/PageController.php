<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PageResource;
use App\Models\Page;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/**
 * Public, read-only page content. Only published pages and sections are returned.
 */
class PageController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return PageResource::collection(Page::published()->orderBy('id')->get());
    }

    public function show(string $slug): PageResource
    {
        $page = Page::published()
            ->where('slug', $slug)
            ->with(['sections' => fn ($q) => $q->published()->with('media')])
            ->firstOrFail();

        return new PageResource($page);
    }
}
