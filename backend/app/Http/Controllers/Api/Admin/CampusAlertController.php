<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Services\CampusAlertService;
use Illuminate\Http\Request;

class CampusAlertController extends Controller
{
    protected $campusAlertService;

    public function __construct(CampusAlertService $campusAlertService)
    {
        $this->campusAlertService = $campusAlertService;
    }

    public function index()
    {
        $alerts = $this->campusAlertService->getAllAlerts();
        return response()->json($alerts);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'message' => 'required|string',
            'delivery_methods' => 'required|array',
            'delivery_methods.*' => 'string|in:sms,email,mobileApp,mobile_app'
        ]);

        // Normalize delivery methods: convert mobileApp to mobile_app for consistency
        $normalizedMethods = array_map(function($method) {
            return $method === 'mobileApp' ? 'mobile_app' : $method;
        }, $validated['delivery_methods']);

        $alert = $this->campusAlertService->createAlert(
            $validated['title'],
            $validated['message'],
            $normalizedMethods,
            $request->user()->id  // admin_id
        );

        return response()->json([
            'message' => 'Campus alert created successfully',
            'data' => $alert
        ], 201);
    }

    public function destroy($id)
    {
        $this->campusAlertService->deleteAlert($id);
        return response()->json(['message' => 'Campus alert deleted successfully']);
    }
} 