<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Config;

class ApiKeyAuth
{
    public function handle(Request $request, Closure $next)
    {
        $apiKey = $request->header('X-API-Key');

        if (!$apiKey || $apiKey !== Config::get('app.api_key')) {
            return response()->json([
                'message' => 'Invalid API key'
            ], 401);
        }

        return $next($request);
    }
} 