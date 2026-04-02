<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Foundation\Support\Providers\RouteServiceProvider as ServiceProvider;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Route;

class RouteServiceProvider extends ServiceProvider
{
    /**
     * A webes útvonalakhoz használt alapértelmezett namespace.
     *
     * @var string|null
     */
    protected $namespace = 'App\\Http\\Controllers';

    /**
     * Határozza meg a Route modellt kötéseket, mintázatokat, filtereket stb.
     *
     * @return void
     */
    public function boot()
    {
        // Rate Limiter beállítása az API-hoz
        $this->configureRateLimiting();

        $this->routes(function () {

            // --- API ÚTVONALAK BETÖLTÉSE ---
            Route::prefix('api') // Minden útvonalat /api előtaggal lát el
                ->middleware('api') // A 'api' middleware csoportot használja
                ->namespace($this->namespace) // Használja a fenti namespace-t (App\Http\Controllers)
                ->group(base_path('routes/api.php')); // Betölti a routes/api.php fájlt

            // --- WEB ÚTVONALAK BETÖLTÉSE ---
            Route::middleware('web') // A 'web' middleware csoportot használja
                ->namespace($this->namespace)
                ->group(base_path('routes/web.php')); // Betölti a routes/web.php fájlt
        });
    }

    /**
     * Konfigurálja az API kérések Rate Limiting-jét.
     *
     * @return void
     */
    protected function configureRateLimiting()
    {
        RateLimiter::for('api', function (Request $request) {
            return Limit::perMinute(60)->by(optional($request->user())->id ?: $request->ip());
        });
    }
}
