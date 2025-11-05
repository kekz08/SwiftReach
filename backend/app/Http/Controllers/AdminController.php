<?php

namespace App\Http\Controllers;

use App\Models\Admin;
use App\Models\EmergencyReport;
use App\Models\User;
use App\Models\CampusAlert;
use App\Models\ActivityLog;
use App\Services\EmergencyReportService;
use App\Services\CampusAlertService;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;

class AdminController extends Controller
{
    protected $emergencyReportService;
    protected $campusAlertService;
    protected $activityLogService;

    public function __construct(
        EmergencyReportService $emergencyReportService,
        CampusAlertService $campusAlertService,
        ActivityLogService $activityLogService
    ) {
        $this->emergencyReportService = $emergencyReportService;
        $this->campusAlertService = $campusAlertService;
        $this->activityLogService = $activityLogService;
    }

    // Landing page
    public function landing()
    {
        return view('admin.landing');
    }

    // Show login form
    public function showLogin()
    {
        return view('admin.login');
    }

    // Handle login (web)
    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $admin = Admin::where('email', $validated['email'])->first();

        if (!$admin || !Hash::check($validated['password'], $admin->password)) {
            return back()->withErrors(['email' => 'Invalid credentials'])->withInput();
        }

        Auth::guard('admin')->login($admin);
        
        // Log activity
        $this->activityLogService->logActivity(
            $admin->id,
            'admin_login',
            'Admin logged in'
        );

        return redirect()->route('admin.dashboard');
    }

    // Handle API login
    public function apiLogin(Request $request)
    {
        try {
            $validated = $request->validate([
                'email' => 'required|email',
                'password' => 'required|string',
            ]);

            $admin = Admin::where('email', $validated['email'])->first();

            if (!$admin || !Hash::check($validated['password'], $admin->password)) {
                return response()->json([
                    'message' => 'Invalid credentials. Please check your email and password.'
                ], 401);
            }

            // Check if admin is active
            if ($admin->status !== 'active') {
                return response()->json([
                    'message' => 'Your account is not active. Please contact the administrator.'
                ], 403);
            }

            // Create token
            $token = $admin->createToken('admin-token')->plainTextToken;
            
            // Log activity
            $this->activityLogService->logActivity(
                $admin->id,
                'admin_login',
                'Admin logged in via API'
            );

            return response()->json([
                'message' => 'Login successful',
                'token' => $token,
                'admin' => [
                    'id' => $admin->id,
                    'name' => $admin->name,
                    'email' => $admin->email,
                    'role' => $admin->role,
                ]
            ], 200);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'message' => 'Validation error',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Admin API login error: ' . $e->getMessage());
            return response()->json([
                'message' => 'An error occurred during login. Please try again.'
            ], 500);
        }
    }

    // Logout
    public function logout(Request $request)
    {
        $admin = Auth::guard('admin')->user();
        
        if ($admin) {
            $this->activityLogService->logActivity(
                $admin->id,
                'admin_logout',
                'Admin logged out'
            );
        }

        Auth::guard('admin')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('admin.landing');
    }

    // Dashboard
    public function dashboard()
    {
        return view('admin.dashboard');
    }

    // Report Management
    public function reportManagement()
    {
        return view('admin.report-management');
    }

    // Report History
    public function reportHistory()
    {
        return view('admin.report-history');
    }

    // Campus Alert
    public function campusAlert()
    {
        return view('admin.campus-alert');
    }

    // User Information
    public function userInformation()
    {
        return view('admin.user-information');
    }
}

