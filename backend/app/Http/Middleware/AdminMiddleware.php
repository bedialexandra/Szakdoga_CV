<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Auth;

class AdminMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Ellenőrzi, hogy a felhasználó be van-e jelentkezve
        if (!Auth::check()) {
            return redirect('/login');
        }

        // Ellenőrzi a felhasználó szerepét
        $user = Auth::user();

        if ($user->role === 'admin') {
            // Ha a szerepkör admin, engedélyezi a kérés folytatását
            return $next($request);
        }

        // Ha a szerepkör nem admin, megtagadjuk a hozzáférést
        return abort(403, 'Nincs jogosultsága ehhez a művelethez.');

    }
}
