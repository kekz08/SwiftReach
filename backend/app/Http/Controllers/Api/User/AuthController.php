<?php

namespace App\Http\Controllers\Api\User;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{
    use ApiResponseTrait;

    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'username' => 'required|string|unique:users',
            'full_name' => 'required|string',
            'email' => 'required|email|unique:users',
            'password' => 'required|string|min:6',
            'contact_person' => 'required|string',
            'contact_number' => 'required|string',
            'address' => 'required|string'
        ]);

        if ($validator->fails()) {
            return $this->errorResponse($validator->errors(), 422);
        }

        $user = User::create([
            'username' => $request->username,
            'full_name' => $request->full_name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'contact_person' => $request->contact_person,
            'contact_number' => $request->contact_number,
            'address' => $request->address
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return $this->successResponse([
            'user' => $user,
            'token' => $token
        ], 'User registered successfully');
    }

    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required|string'
        ]);

        if ($validator->fails()) {
            return $this->errorResponse($validator->errors(), 422);
        }

        if (!Auth::attempt($request->only('email', 'password'))) {
            return $this->errorResponse('Invalid credentials', 401);
        }

        $user = User::where('email', $request->email)->first();
        $token = $user->createToken('auth_token')->plainTextToken;

        return $this->successResponse([
            'user' => $user,
            'token' => $token
        ], 'Login successful');
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return $this->successResponse(null, 'Logged out successfully');
    }

    public function profile(Request $request)
    {
        $user = $request->user();
        return $this->successResponse($user, 'Profile retrieved successfully');
    }

    public function updateProfile(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'full_name' => 'sometimes|required|string|max:255',
            'username' => 'sometimes|required|string|unique:users,username,' . $request->user()->id,
            'personal_contact_number' => 'sometimes|required|string|max:20',
            'guardian_contact_person' => 'sometimes|required|string|max:255',
            'guardian_contact_number' => 'sometimes|required|string|max:20',
            'guardian_address' => 'sometimes|required|string|max:500',
            'address' => 'sometimes|required|string|max:500',
            'profile_picture' => 'nullable|image|max:5120', // 5MB max
        ]);

        if ($validator->fails()) {
            return $this->errorResponse($validator->errors(), 422);
        }

        $user = $request->user();
        
        // Update user fields
        if ($request->has('full_name')) $user->full_name = $request->full_name;
        if ($request->has('username')) $user->username = $request->username;
        if ($request->has('personal_contact_number')) $user->personal_contact_number = $request->personal_contact_number;
        if ($request->has('guardian_contact_person')) $user->guardian_contact_person = $request->guardian_contact_person;
        if ($request->has('guardian_contact_number')) $user->guardian_contact_number = $request->guardian_contact_number;
        if ($request->has('guardian_address')) $user->guardian_address = $request->guardian_address;
        if ($request->has('address')) $user->address = $request->address;

        // Handle profile picture upload
        if ($request->hasFile('profile_picture')) {
            $file = $request->file('profile_picture');
            $filename = time() . '_' . $file->getClientOriginalName();
            // Use 'public' disk explicitly to save to storage/app/public/profile_pictures
            $file->storeAs('profile_pictures', $filename, 'public');
            // Store only 'profile_pictures/filename' - the /storage/ prefix is added by the public symlink
            $user->profile_picture = 'profile_pictures/' . $filename;
        }

        $user->save();

        return $this->successResponse($user, 'Profile updated successfully');
    }
} 