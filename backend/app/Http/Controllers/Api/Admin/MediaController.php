<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\MediaUploadRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $media = Media::withCount(['sections', 'programs', 'announcements'])->latest()->get();

        return MediaResource::collection($media);
    }

    public function store(MediaUploadRequest $request): JsonResponse
    {
        $file = $request->file('file');

        // Laravel generates a random file name, so the original name can never
        // be used for path traversal (../) or to overwrite another file.
        $path = $file->store('media', 'public');

        $media = Media::create([
            'filename' => mb_substr(basename($file->getClientOriginalName()), 0, 200),
            'path' => $path,
            'mime_type' => $file->getMimeType(),
            'size' => $file->getSize(),
            'alt_text' => $request->validated('alt_text'),
        ]);

        return (new MediaResource($media))
            ->additional(['message' => 'Image uploaded.'])
            ->response()->setStatusCode(201);
    }

    public function update(Request $request, Media $media): MediaResource
    {
        $data = $request->validate(['alt_text' => ['nullable', 'string', 'max:255']]);
        $media->update(['alt_text' => isset($data['alt_text']) ? trim(strip_tags($data['alt_text'])) : null]);

        return (new MediaResource($media))->additional(['message' => 'Image details saved.']);
    }

    /**
     * Deleting an image clears it from any section/program/announcement that used it
     * (foreign keys are "null on delete"), then removes the file.
     */
    public function destroy(Media $media): JsonResponse
    {
        $path = $media->path;

        DB::transaction(fn () => $media->delete());
        Storage::disk('public')->delete($path);

        return response()->json(['message' => 'Image deleted.']);
    }
}
