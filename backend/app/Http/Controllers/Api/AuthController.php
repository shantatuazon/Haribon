<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

/**
 * Cookie-based SPA login with Laravel Sanctum.
 * The React app first calls GET /sanctum/csrf-cookie, then POST /api/login.
 */
class AuthController extends Controller
{
    public function login(LoginRequest $request): JsonResponse
    {
        // Sanctum only starts a session for requests from SANCTUM_STATEFUL_DOMAINS.
        if (! $request->hasSession()) {
            return response()->json([
                'message' => 'Sign in from the CMS website (check FRONTEND_URL and SANCTUM_STATEFUL_DOMAINS in backend/.env).',
            ], 400);
        }

        if (! Auth::guard('web')->attempt($request->validated())) {
            throw ValidationException::withMessages([
                'email' => 'These credentials do not match our records.',
            ]);
        }

        $user = Auth::guard('web')->user();

        if (! $user->is_admin) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return response()->json(['message' => 'This account does not have CMS access.'], 403);
        }

        // Prevent session fixation.
        $request->session()->regenerate();

        return response()->json(['data' => $this->userPayload($user), 'message' => 'Signed in.']);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['message' => 'Signed out.']);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->userPayload($request->user())]);
    }

    private function userPayload($user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'is_admin' => (bool) $user->is_admin,
        ];
    }
}
