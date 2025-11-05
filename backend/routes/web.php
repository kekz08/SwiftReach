<?php

use App\Http\Controllers\AdminController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::get('/', [AdminController::class, 'landing'])->name('admin.landing');
Route::get('/login', [AdminController::class, 'showLogin'])->name('admin.login');
Route::post('/login', [AdminController::class, 'login'])->name('admin.login.submit');

// Protected admin routes
Route::middleware(['auth:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/dashboard', [AdminController::class, 'dashboard'])->name('dashboard');
    Route::get('/report-management', [AdminController::class, 'reportManagement'])->name('report-management');
    Route::get('/report-history', [AdminController::class, 'reportHistory'])->name('report-history');
    Route::get('/campus-alert', [AdminController::class, 'campusAlert'])->name('campus-alert');
    Route::get('/user-information', [AdminController::class, 'userInformation'])->name('user-information');
    Route::post('/logout', [AdminController::class, 'logout'])->name('logout');
});
