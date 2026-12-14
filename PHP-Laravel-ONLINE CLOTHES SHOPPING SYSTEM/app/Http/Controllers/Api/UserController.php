<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AuditLogService;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function index()
    {
        $users = User::with('roles')->get();
        return response()->json($users);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|min:3',
            'email' => 'required|email|unique:users,email',
            'phone' => 'required|string|min:10|max:12',
            'password' => 'required|string|min:8',
            'role' => 'required|in:admin,customer',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
            'password' => bcrypt($request->password),
            'status' => 'active',
        ]);

        $user->assignRole($request->role);

        AuditLogService::log(auth()->id(), 'create', 'users', $user->id, $user->name);

        return response()->json($user->load('roles'), 201);
    }

    public function show(User $user)
    {
        return response()->json($user->load('roles'));
    }

    public function update(Request $request, User $user)
    {
        $request->validate([
            'name' => 'sometimes|string|min:3',
            'email' => 'sometimes|email|unique:users,email,' . $user->id,
            'phone' => 'sometimes|string|min:10|max:12',
            'status' => 'sometimes|in:active,suspended,inactive',
            'role' => 'sometimes|in:admin,customer',
        ]);

        $user->update($request->only(['name', 'email', 'phone', 'status']));

        if ($request->has('role')) {
            $user->syncRoles([$request->role]);
        }

        AuditLogService::log(auth()->id(), 'update', 'users', $user->id, $user->name);

        return response()->json($user->load('roles'));
    }

    public function destroy(User $user)
    {
        if ($user->id === auth()->id()) {
            return response()->json(['message' => 'Cannot delete yourself'], 400);
        }

        $userName = $user->name;
        $user->delete();

        AuditLogService::log(auth()->id(), 'delete', 'users', $user->id, $userName);

        return response()->json(['message' => 'User deleted successfully']);
    }
}
