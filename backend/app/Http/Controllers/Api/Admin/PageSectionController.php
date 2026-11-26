<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\PageSectionRequest;
use App\Http\Resources\PageSectionResource;
use App\Models\Page;
use App\Models\PageSection;
use Illuminate\Http\JsonResponse;

class PageSectionController extends Controller
{
    public function store(PageSectionRequest $request, Page $page): JsonResponse
    {
        $data = $request->validated();
        $data['status'] ??= PageSection::STATUS_PUBLISHED;
        $data['display_order'] ??= (int) $page->sections()->max('display_order') + 10;

        $section = $page->sections()->create($data);

        return (new PageSectionResource($section->load('media')))
            ->additional(['message' => 'Section added.'])
            ->response()->setStatusCode(201);
    }

    public function update(PageSectionRequest $request, PageSection $section): PageSectionResource
    {
        $section->update($request->validated());

        return (new PageSectionResource($section->load('media')))->additional(['message' => 'Section saved.']);
    }

    public function destroy(PageSection $section): JsonResponse
    {
        $section->delete();

        return response()->json(['message' => 'Section deleted.']);
    }
}
