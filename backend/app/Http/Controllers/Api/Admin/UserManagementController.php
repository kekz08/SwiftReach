<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserManagementController extends Controller
{
    protected $activityLogService;

    public function __construct(ActivityLogService $activityLogService)
    {
        $this->activityLogService = $activityLogService;
    }

    public function index(Request $request)
    {
        $query = User::query();

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        if ($request->has('role')) {
            $query->where('role', $request->role);
        }

        $users = $query->paginate(10);

        return response()->json(['data' => $users]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users',
            'phone' => 'required|string|max:20',
            'password' => 'required|string|min:8',
            'role' => ['required', Rule::in(['user', 'admin'])],
            'department' => 'required|string|max:255',
            'position' => 'required|string|max:255'
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
            'department' => $validated['department'],
            'position' => $validated['position']
        ]);

        $this->activityLogService->logActivity(
            auth()->id(),
            'user_created',
            "Created new user: {$user->name}"
        );

        return response()->json([
            'message' => 'User created successfully',
            'data' => $user
        ], 201);
    }

    public function show($id)
    {
        $user = User::with(['emergencyReports', 'activityLogs'])->findOrFail($id);
        return response()->json(['data' => $user]);
    }

    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => ['sometimes', 'email', Rule::unique('users')->ignore($id)],
            'phone' => 'sometimes|string|max:20',
            'role' => ['sometimes', Rule::in(['user', 'admin'])],
            'department' => 'sometimes|string|max:255',
            'position' => 'sometimes|string|max:255',
            'status' => ['sometimes', Rule::in(['active', 'inactive'])]
        ]);

        $user->update($validated);

        $this->activityLogService->logActivity(
            auth()->id(),
            'user_updated',
            "Updated user: {$user->name}"
        );

        return response()->json([
            'message' => 'User updated successfully',
            'data' => $user
        ]);
    }

    public function destroy($id)
    {
        $user = User::findOrFail($id);
        $userName = $user->name;
        $user->delete();

        $this->activityLogService->logActivity(
            auth()->id(),
            'user_deleted',
            "Deleted user: {$userName}"
        );

        return response()->json(['message' => 'User deleted successfully']);
    }

    public function resetPassword(Request $request, $id)
    {
        $validated = $request->validate([
            'password' => 'required|string|min:8|confirmed'
        ]);

        $user = User::findOrFail($id);
        $user->update([
            'password' => Hash::make($validated['password'])
        ]);

        $this->activityLogService->logActivity(
            auth()->id(),
            'password_reset',
            "Reset password for user: {$user->name}"
        );

        return response()->json(['message' => 'Password reset successfully']);
    }
} 