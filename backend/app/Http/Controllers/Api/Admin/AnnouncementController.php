<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\AnnouncementRequest;
use App\Http\Resources\AnnouncementResource;
use App\Models\Announcement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AnnouncementController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return AnnouncementResource::collection(
            Announcement::with('media')->orderByDesc('created_at')->orderByDesc('id')->get()
        );
    }

    public function store(AnnouncementRequest $request): JsonResponse
    {
        $announcement = Announcement::create($this->withPublishDate($request->validated()));

        return (new AnnouncementResource($announcement->load('media')))
            ->additional(['message' => 'Announcement created.'])
            ->response()->setStatusCode(201);
    }

    public function show(Announcement $announcement): AnnouncementResource
    {
        return new AnnouncementResource($announcement->load('media'));
    }

    public function update(AnnouncementRequest $request, Announcement $announcement): AnnouncementResource
    {
        $announcement->update($this->withPublishDate($request->validated(), $announcement));

        return (new AnnouncementResource($announcement->load('media')))->additional(['message' => 'Announcement saved.']);
    }

    public function destroy(Announcement $announcement): JsonResponse
    {
        $announcement->delete();

        return response()->json(['message' => 'Announcement deleted.']);
    }

    /**
     * Publishing without a date means "publish now".
     */
    private function withPublishDate(array $data, ?Announcement $announcement = null): array
    {
        $status = $data['status'] ?? $announcement?->status;
        $hasDate = ! empty($data['published_at']) || (! array_key_exists('published_at', $data) && $announcement?->published_at);

        if ($status === Announcement::STATUS_PUBLISHED && ! $hasDate) {
            $data['published_at'] = now();
        }

        return $data;
    }
}
