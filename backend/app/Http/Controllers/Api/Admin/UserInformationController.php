<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Traits\ApiResponseTrait;
use App\Traits\LogsActivity;
use Illuminate\Http\Request;

class UserInformationController extends Controller
{
    use ApiResponseTrait, LogsActivity;

    public function index(Request $request)
    {
        $query = User::query();

        // Search functionality
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('username', 'like', "%{$search}%")
                  ->orWhere('full_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        // Get all users (not paginated) and format for frontend
        $users = $query->latest()->get();
        
        $formattedUsers = $users->map(function($user) {
            return [
                'id' => $user->id,
                'username' => $user->username,
                'fullname' => $user->full_name,
                'email' => $user->email,
                'contact_person' => $user->contact_person,
                'contact_number' => $user->contact_number,
                'personal_contact_person' => $user->personal_contact_person,
                'personal_contact_number' => $user->personal_contact_number,
                'guardian_contact_person' => $user->guardian_contact_person,
                'guardian_contact_number' => $user->guardian_contact_number,
                'guardian_address' => $user->guardian_address,
                'address' => $user->address,
                'profile_picture' => $user->profile_picture,
                'created_at' => $user->created_at,
            ];
        });

        return response()->json($formattedUsers);
    }

    public function show($id)
    {
        $user = User::with(['emergencyReports' => function($query) {
            $query->with('emergencyType');
        }])->findOrFail($id);

        return $this->successResponse($user);
    }

    public function destroy($id)
    {
        $user = User::findOrFail($id);
        
        // Log the activity before deleting
        $this->logActivity(
            auth()->id(),
            'user_deleted',
            "Admin deleted user: {$user->username}",
            ['user_id' => $user->id]
        );

        $user->delete();

        return $this->successResponse(null, 'User deleted successfully');
    }
} 