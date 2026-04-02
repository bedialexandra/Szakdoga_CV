<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {

        // Ellenőrizzük, hogy be van-e jelentkezve
        if (!$request->user()) {
            return response()->json(['message' => 'Bejelentkezés szükséges.'], 401);
        }

        // Ellenőrizzük, hogy a felhasználó szerepköre benne van-e az engedélyezett listában
        if (!in_array($request->user()->role, $roles)) {
            return response()->json(['message' => 'Nincs jogosultságod a művelethez.'], 403);
        }

        return $next($request);
    }
}
