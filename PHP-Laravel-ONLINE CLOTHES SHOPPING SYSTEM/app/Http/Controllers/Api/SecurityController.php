<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SuspiciousActivity;
use App\Models\User;
use Illuminate\Http\Request;

class SecurityController extends Controller
{
    public function suspiciousActivities(Request $request)
    {
        $query = SuspiciousActivity::with('user')->latest();

        if ($request->filled('type')) {
            $query->where('activity_type', $request->type);
        }
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('description', 'like', "%{$search}%")
                  ->orWhere('ip_address', 'like', "%{$search}%")
                  ->orWhereHas('user', fn ($uq) => $uq->where('email', 'like', "%{$search}%")->orWhere('name', 'like', "%{$search}%"));
            });
        }

        return response()->json($query->paginate(20));
    }

    public function resolveActivity(SuspiciousActivity $activity)
    {
        $activity->update([
            'metadata' => array_merge($activity->metadata ?? [], [
                'status' => 'resolved',
                'resolved_by' => auth()->id(),
                'resolved_at' => now()->toDateTimeString(),
            ]),
        ]);
        return response()->json(['message' => 'Activity marked as resolved']);
    }

    public function destroyActivity(SuspiciousActivity $activity)
    {
        $activity->delete();
        return response()->json(['message' => 'Activity deleted']);
    }

    public function blockUser(User $user)
    {
        $user->update(['status' => 'suspended']);
        return response()->json(['message' => "User {$user->email} suspended"]);
    }

    public function unblockUser(User $user)
    {
        $user->update(['status' => 'active']);
        return response()->json(['message' => "User {$user->email} reactivated"]);
    }
}
