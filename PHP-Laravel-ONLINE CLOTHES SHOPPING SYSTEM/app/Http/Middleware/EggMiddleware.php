<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EggMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $eggType = $request->input('egg_type');
        $price = $request->input('price');

        if ($eggType === 'yellow' && $price != 300) {
            return back()->with('error', 'Yellow eggs must have a price of 300 RWF.');
        }

        if ($eggType === 'white' && $price != 250) {
            return back()->with('error', 'White eggs must have a price of 250 RWF.');
        }

        if (!in_array($eggType, ['yellow', 'white'])) {
            return back()->with('error', 'Invalid egg type.');
        }

        return $next($request);
    }
}