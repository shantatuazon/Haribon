<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProgramResource;
use App\Models\Program;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProgramController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $programs = Program::published()->with('media')->orderBy('display_order')->orderBy('id')->get();

        return ProgramResource::collection($programs);
    }
}
