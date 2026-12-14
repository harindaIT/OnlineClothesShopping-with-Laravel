<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    public function index()
    {
        $settings = Setting::all()->groupBy('group');
        $result = [];
        foreach ($settings as $group => $items) {
            $result[$group] = $items->pluck('value', 'key');
        }
        return response()->json($result);
    }

    public function update(Request $request)
    {
        $request->validate([
            'group' => 'required|string',
            'settings' => 'required|array',
        ]);

        foreach ($request->settings as $key => $value) {
            Setting::updateOrCreate(
                ['group' => $request->group, 'key' => $key],
                ['value' => $value]
            );
        }

        return response()->json(['message' => 'Settings saved successfully']);
    }
}
