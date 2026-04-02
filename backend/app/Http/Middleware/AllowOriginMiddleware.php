<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class AllowOriginMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        $response = $next($request);

        $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:5173');
        $response->headers->set('Access-Control-Allow-Methods', 'POST, GET, OPTIONS, PUT, DELETE');
        $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');

        if ($request->isMethod('OPTIONS')) {
            return $response;
        }

        return $response;
    }
}
