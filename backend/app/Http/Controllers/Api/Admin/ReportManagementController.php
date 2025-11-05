<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Services\EmergencyReportService;
use Illuminate\Http\Request;

class ReportManagementController extends Controller
{
    protected $emergencyReportService;

    public function __construct(EmergencyReportService $emergencyReportService)
    {
        $this->emergencyReportService = $emergencyReportService;
    }

    public function index(Request $request)
    {
        $filters = $request->only(['status', 'type', 'date_from', 'date_to']);
        $reports = $this->emergencyReportService->getAllReports($filters);
        
        // Format reports for frontend
        $formattedReports = $reports->map(function ($report) {
            // Use the model's image_url accessor which automatically handles the /storage/ prefix
            return [
                'id' => $report->id,
                'emergency_type' => $report->emergencyType->name ?? 'N/A',
                'emergency_type_slug' => $report->emergencyType->slug ?? null,
                'emergency_type_icon' => $report->emergencyType->icon ?? null,
                'user' => $report->user->full_name ?? 'N/A',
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
        
        return response()->json($formattedReports);
    }

    public function updateStatus(Request $request, $id)
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,in_progress,resolved,rejected',
            'admin_notes' => 'nullable|string'
        ]);

        $report = $this->emergencyReportService->updateReportStatus(
            $id,
            $validated['status'],
            $validated['admin_notes'] ?? null
        );

        return response()->json([
            'message' => 'Report status updated successfully',
            'data' => $report
        ]);
    }

    public function destroy($id)
    {
        $this->emergencyReportService->deleteReport($id);
        return response()->json(['message' => 'Report deleted successfully']);
    }
} 