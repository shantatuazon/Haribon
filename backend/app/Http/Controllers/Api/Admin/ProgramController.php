<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProgramRequest;
use App\Http\Resources\ProgramResource;
use App\Models\Program;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProgramController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return ProgramResource::collection(Program::with('media')->orderBy('display_order')->orderBy('id')->get());
    }

    public function store(ProgramRequest $request): JsonResponse
    {
        $data = $this->withPublishDate($request->validated());
        $data['display_order'] ??= (int) Program::max('display_order') + 10;

        $program = Program::create($data);

        return (new ProgramResource($program->load('media')))
            ->additional(['message' => 'Program created.'])
            ->response()->setStatusCode(201);
    }

    public function show(Program $program): ProgramResource
    {
        return new ProgramResource($program->load('media'));
    }

    public function update(ProgramRequest $request, Program $program): ProgramResource
    {
        $program->update($this->withPublishDate($request->validated(), $program));

        return (new ProgramResource($program->load('media')))->additional(['message' => 'Program saved.']);
    }

    public function destroy(Program $program): JsonResponse
    {
        $program->delete();

        return response()->json(['message' => 'Program deleted.']);
    }

    private function withPublishDate(array $data, ?Program $program = null): array
    {
        $status = $data['status'] ?? $program?->status;
        if ($status === Program::STATUS_PUBLISHED && empty($data['published_at']) && ! $program?->published_at) {
            $data['published_at'] = now();
        }

        return $data;
    }
}
