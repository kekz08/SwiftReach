<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Validator;

class GoogleAuthController extends Controller
{
    /**
     * Handle Google Sign-In
     */
    public function handleGoogleAuth(Request $request)
    {
        try {
            // Validate incoming request
            $validator = Validator::make($request->all(), [
                'googleToken' => 'required|string',
                'userInfo' => 'required|array',
                'userInfo.email' => 'required|email',
                'userInfo.name' => 'required|string',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Invalid request data',
                    'errors' => $validator->errors()
                ], 400);
            }

            $userInfo = $request->userInfo;
            $email = strtolower($userInfo['email']);

            // Validate domain restriction
            if (!$this->isValidDomain($email)) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Only SSCT accounts (@ssct.edu.ph) are allowed to access this app'
                ], 403);
            }

            // Check if user already exists
            $user = User::where('email', $email)->first();

            if ($user) {
                // User exists, log them in
                $token = $user->createToken('auth_token')->plainTextToken;

                return response()->json([
                    'status' => 'success',
                    'message' => 'Login successful',
                    'data' => [
                        'token' => $token,
                        'user' => [
                            'id' => $user->id,
                            'username' => $user->username,
                            'fullName' => $user->full_name,
                            'email' => $user->email,
                            'role' => $user->role,
                        ]
                    ]
                ], 200);
            } else {
                // Create new user from Google info
                $user = $this->createUserFromGoogle($userInfo);

                if ($user) {
                    $token = $user->createToken('auth_token')->plainTextToken;

                    return response()->json([
                        'status' => 'success',
                        'message' => 'Account created and logged in successfully',
                        'data' => [
                            'token' => $token,
                            'user' => [
                                'id' => $user->id,
                                'username' => $user->username,
                                'fullName' => $user->full_name,
                                'email' => $user->email,
                                'role' => $user->role,
                            ]
                        ]
                    ], 201);
                } else {
                    return response()->json([
                        'status' => 'error',
                        'message' => 'Failed to create user account'
                    ], 500);
                }
            }

        } catch (\Exception $e) {
            \Log::error('Google Auth Error: ' . $e->getMessage());
            
            return response()->json([
                'status' => 'error',
                'message' => 'Authentication failed. Please try again.',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Validate if email is from allowed domain
     */
    private function isValidDomain($email)
    {
        $allowedDomain = '@ssct.edu.ph';
        return str_ends_with($email, $allowedDomain);
    }

    /**
     * Create a new user from Google information
     */
    private function createUserFromGoogle($userInfo)
    {
        try {
            $email = strtolower($userInfo['email']);
            
            // Extract username from email (before @)
            $emailUsername = explode('@', $email)[0];
            
            // Check if username already exists, make it unique
            $username = $emailUsername;
            $counter = 1;
            while (User::where('username', $username)->exists()) {
                $username = $emailUsername . $counter;
                $counter++;
            }

            // Create user with default values
            $user = User::create([
                'username' => $username,
                'full_name' => $userInfo['name'] ?? $userInfo['given_name'] . ' ' . $userInfo['family_name'] ?? 'Google User',
                'email' => $email,
                'password' => Hash::make(Str::random(32)), // Random password for Google users
                'contact_person' => 'Not Specified',
                'contact_number' => 'Not Specified',
                'address' => 'Not Specified',
                'role' => 'user',
                'google_id' => $userInfo['id'] ?? null,
                'email_verified_at' => now(), // Auto-verify Google users
            ]);

            return $user;

        } catch (\Exception $e) {
            \Log::error('Create User from Google Error: ' . $e->getMessage());
            return null;
        }
    }
}

