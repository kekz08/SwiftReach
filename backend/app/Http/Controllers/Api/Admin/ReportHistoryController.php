<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Services\EmergencyReportService;
use Illuminate\Http\Request;

class ReportHistoryController extends Controller
{
    protected $emergencyReportService;

    public function __construct(EmergencyReportService $emergencyReportService)
    {
        $this->emergencyReportService = $emergencyReportService;
    }

    public function index(Request $request)
    {
        $filters = $request->only([
            'status',
            'type',
            'date_from',
            'date_to',
            'user_id',
            'location'
        ]);

        // IMPORTANT: Use getAllReports BUT override to get ALL reports first (no status filter)
        // Then manually filter for resolved/rejected to match what ReportManagement does
        // This ensures we use the exact same query and data retrieval as ReportManagement
        $tempFilters = $filters;
        unset($tempFilters['status']); // Remove status to get ALL reports
        
        // Get all reports using the same method as ReportManagement
        $allReports = $this->emergencyReportService->getAllReports($tempFilters);
        
        // Filter collection for resolved/rejected - this preserves model accessors
        $history = $allReports->filter(function ($report) {
            return in_array($report->status, ['resolved', 'rejected']);
        });
        
        // Format history for frontend - use EXACT same code as ReportManagement
        $formattedHistory = $history->map(function ($report) {
            // Debug: Log first report to see what we're getting from database
            if ($report->id == 2 || $report->id == 3) {
                \Log::info("ReportHistory - Report ID {$report->id}", [
                    'raw_image' => $report->getRawOriginal('image'),
                    'image_attribute' => $report->image,
                    'image_url_accessor' => $report->image_url,
                    'gdrive_link' => $report->gdrive_link,
                    'status' => $report->status,
                ]);
            }
            
            // Use the model's image_url accessor which automatically handles the /storage/ prefix
            // This is IDENTICAL to ReportManagementController line 24-42
            return [
                'id' => $report->id,
                'emergency_type' => $report->emergencyType->name ?? 'N/A',
                'emergency_type_slug' => $report->emergencyType->slug ?? null,
                'emergency_type_icon' => $report->emergencyType->icon ?? null,
                'user' => $report->user->full_name ?? 'N/A',
                'reported_by' => $report->user->full_name ?? 'N/A',
                'username' => $report->user->username ?? 'N/A',
                'location' => $report->location,
                'description' => $report->description,
                'image' => $report->image,
                'image_url' => $report->image_url, // Uses the model's accessor
                'image_path' => $report->image, // For backward compatibility
                'gdrive_link' => $report->gdrive_link ?? null,
                'status' => $report->status,
                'created_at' => $report->created_at,
                'updated_at' => $report->updated_at,
            ];
        });
        
        return response()->json($formattedHistory->values());
    }

    public function show($id)
    {
        $report = $this->emergencyReportService->getReportWithHistory($id);
        return response()->json(['data' => $report]);
    }

    public function export(Request $request)
    {
        $filters = $request->only([
            'status',
            'type',
            'date_from',
            'date_to',
            'user_id',
            'location'
        ]);

        $exportData = $this->emergencyReportService->exportReportHistory($filters);
        
        return response()->json([
            'message' => 'Report history exported successfully',
            'data' => $exportData
        ]);
    }
} 