<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Services\EmergencyReportService;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    protected $emergencyReportService;
    protected $activityLogService;

    public function __construct(
        EmergencyReportService $emergencyReportService,
        ActivityLogService $activityLogService
    ) {
        $this->emergencyReportService = $emergencyReportService;
        $this->activityLogService = $activityLogService;
    }

    public function getStats()
    {
        try {
            $stats = [
                'activeEmergencies' => $this->emergencyReportService->getActiveAlertsCount(),
                'totalReports' => $this->emergencyReportService->getTotalReports(),
                'alertsSent' => \App\Models\CampusAlert::count(),
                'registeredUsers' => \App\Models\User::count(),
                'pendingReports' => $this->emergencyReportService->getPendingReportsCount(),
                'resolvedReports' => $this->emergencyReportService->getResolvedReportsCount(),
                'reportsByType' => $this->emergencyReportService->getReportsByType(),
                'reportsByStatus' => $this->emergencyReportService->getReportsByStatus(),
            ];

            return response()->json($stats);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function getRecentReports(Request $request)
    {
        try {
            $reports = $this->emergencyReportService->getRecentReports();
            
            // Format reports for frontend
            $formattedReports = $reports->map(function ($report) {
                // Use the model's image_url accessor which automatically handles the /storage/ prefix
                return [
                    'id' => $report->id,
                    'emergency_type' => $report->emergencyType->name ?? 'N/A',
                    'location' => $report->location,
                    'image' => $report->image,
                    'image_path' => $report->image, // For backward compatibility
                    'image_url' => $report->image_url, // Uses the model's accessor
                    'gdrive_link' => $report->gdrive_link ?? null,
                    'created_at' => $report->created_at,
                    'status' => $report->status,
                    'user' => $report->user->full_name ?? 'N/A',
                    'description' => $report->description
                ];
            });
            
            return response()->json($formattedReports);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function getActivityTimeline()
    {
        try {
            $activities = $this->activityLogService->getRecentActivities();
            
            // Format activities for frontend
            $formattedActivities = $activities->map(function ($activity) {
                return [
                    'activity' => $activity->description,
                    'timestamp' => $activity->created_at,
                    'type' => $activity->event_type
                ];
            });

            return response()->json($formattedActivities);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
} 