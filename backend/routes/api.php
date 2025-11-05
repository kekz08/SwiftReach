<?php

use App\Http\Controllers\AdminController;
use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;

// User API Controllers
use App\Http\Controllers\Api\User\AuthController as APIAuthController;
use App\Http\Controllers\Api\User\EmergencyReportController as APIEmergencyReportController;
use App\Http\Controllers\Api\User\CampusAlertController as APICampusAlertController;
use App\Http\Controllers\Api\User\NotificationController as APINotificationController;
use App\Http\Controllers\Api\GoogleAuthController;

// Admin API Controllers
use App\Http\Controllers\Api\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Api\Admin\CampusAlertController as AdminCampusAlertController;
use App\Http\Controllers\Api\Admin\NotificationController as AdminNotificationController;
use App\Http\Controllers\Api\Admin\ReportHistoryController as AdminReportHistoryController;
use App\Http\Controllers\Api\Admin\ReportManagementController as AdminReportManagementController;
use App\Http\Controllers\Api\Admin\UserInformationController as AdminUserInformationController;

// Public routes
Route::post('/login', [APIAuthController::class, 'login']);
Route::post('/register', [APIAuthController::class, 'register']);
Route::post('/auth/google', [GoogleAuthController::class, 'handleGoogleAuth']);

// Admin login route
Route::post('/admin/login', [AdminController::class, 'apiLogin']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // User routes
    Route::prefix('user')->group(function () {
        Route::get('/profile', [APIAuthController::class, 'profile']);
        Route::post('/update-profile', [APIAuthController::class, 'updateProfile']);
        Route::post('/logout', [APIAuthController::class, 'logout']);
        
        // Emergency Reports
        Route::post('/emergency-reports', [APIEmergencyReportController::class, 'store']);
        Route::get('/emergency-reports', [APIEmergencyReportController::class, 'index']);
        Route::get('/emergency-reports/{id}', [APIEmergencyReportController::class, 'show']);
        Route::put('/emergency-reports/{id}', [APIEmergencyReportController::class, 'update']);
        Route::put('/emergency-reports/{id}/cancel', [APIEmergencyReportController::class, 'cancel']);
        Route::delete('/emergency-reports/{id}', [APIEmergencyReportController::class, 'destroy']);
        
        // Campus Alerts
        Route::get('/campus-alerts', [APICampusAlertController::class, 'index']);
        Route::get('/campus-alerts/{id}', [APICampusAlertController::class, 'show']);
        
        // Notifications
        Route::get('/notifications', [APINotificationController::class, 'index']);
        Route::get('/notifications/unread-count', [APINotificationController::class, 'unreadCount']);
        Route::post('/notifications/{id}/mark-read', [APINotificationController::class, 'markAsRead']);
        Route::post('/notifications/mark-all-read', [APINotificationController::class, 'markAllAsRead']);
        Route::delete('/notifications/{id}', [APINotificationController::class, 'destroy']);
    });
});

// Admin routes
Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
    // Dashboard
    Route::get('/dashboard/stats', [AdminDashboardController::class, 'getStats']);
    Route::get('/dashboard/recent-reports', [AdminDashboardController::class, 'getRecentReports']);
    Route::get('/dashboard/activity-timeline', [AdminDashboardController::class, 'getActivityTimeline']);

    // Emergency Reports (Report Management)
    Route::get('/reports', [AdminReportManagementController::class, 'index']);
    Route::put('/reports/{report}/status', [AdminReportManagementController::class, 'updateStatus']);
    Route::delete('/reports/{report}', [AdminReportManagementController::class, 'destroy']);
    
    // Report History
    Route::get('/reports/history', [AdminReportHistoryController::class, 'index']);

    // Campus Alerts
    Route::get('/campus-alerts', [AdminCampusAlertController::class, 'index']);
    Route::post('/campus-alerts', [AdminCampusAlertController::class, 'store']);
    Route::delete('/campus-alerts/{alert}', [AdminCampusAlertController::class, 'destroy']);

    // User Information
    Route::get('/user-information', [AdminUserInformationController::class, 'index']);

    // Notifications
    Route::get('/notifications', [AdminNotificationController::class, 'index']);
    Route::post('/notifications/mark-read', [AdminNotificationController::class, 'markAsRead']);
    Route::delete('/notifications/{id}', [AdminNotificationController::class, 'destroy']);
}); 