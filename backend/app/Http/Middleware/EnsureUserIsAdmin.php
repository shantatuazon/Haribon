<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Server-side authorization for every /api/admin/* route.
 * Runs after auth:sanctum, so the user is already authenticated here.
 */
class EnsureUserIsAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user()?->is_admin) {
            return response()->json(['message' => 'You are not allowed to manage website content.'], 403);
        }

        return $next($request);
    }
}
