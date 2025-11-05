<?php

namespace App\Http\Controllers\Api\User;

use App\Http\Controllers\Controller;
use App\Models\CampusAlert;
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
        $alerts = $this->campusAlertService->getActiveAlerts();
        return response()->json([
            'status' => 'success',
            'data' => $alerts
        ]);
    }

    public function show($id)
    {
        $alert = CampusAlert::findOrFail($id);
        return response()->json([
            'status' => 'success',
            'data' => $alert
        ]);
    }
} 