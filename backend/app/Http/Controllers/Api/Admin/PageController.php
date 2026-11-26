<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\PageRequest;
use App\Http\Resources\PageResource;
use App\Models\Page;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class PageController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return PageResource::collection(Page::withCount('sections')->orderBy('id')->get());
    }

    public function store(PageRequest $request): JsonResponse
    {
        $page = Page::create($request->validated());

        return (new PageResource($page->load('sections')))
            ->additional(['message' => 'Page created.'])
            ->response()->setStatusCode(201);
    }

    /**
     * Admin view: includes draft sections too.
     */
    public function show(Page $page): PageResource
    {
        return new PageResource($page->load('sections.media'));
    }

    public function update(PageRequest $request, Page $page): PageResource
    {
        $data = $request->validated();

        if ($page->isCorePage() && isset($data['slug']) && $data['slug'] !== $page->slug) {
            abort(response()->json([
                'message' => 'The slug of a core page cannot be changed because the website uses it.',
                'errors' => ['slug' => ['Core page slugs cannot be changed.']],
            ], 422));
        }

        $page->update($data);

        return (new PageResource($page->load('sections.media')))->additional(['message' => 'Page saved.']);
    }

    public function destroy(Page $page): JsonResponse
    {
        if ($page->isCorePage()) {
            return response()->json([
                'message' => 'Core pages (home, about, donate) can be unpublished but not deleted.',
            ], 422);
        }

        $page->delete(); // sections are removed by the foreign key (cascade)

        return response()->json(['message' => 'Page deleted.']);
    }
}
