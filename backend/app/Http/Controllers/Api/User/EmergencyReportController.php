<?php

namespace App\Http\Controllers\Api\User;

use App\Http\Controllers\Controller;
use App\Models\EmergencyReport;
use App\Services\EmergencyReportService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class EmergencyReportController extends Controller
{
    protected $emergencyReportService;

    public function __construct(EmergencyReportService $emergencyReportService)
    {
        $this->emergencyReportService = $emergencyReportService;
    }

    // Submit a new emergency report
    public function store(Request $request)
    {
        $validated = $request->validate([
            'emergency_type_id' => 'required|exists:emergency_types,id',
            'description' => 'required|string',
            'location' => 'required|string',
            'image' => 'nullable|image|max:5120', // 5MB max
            'gdrive_link' => 'nullable|url',
        ]);

        $report = $this->emergencyReportService->createReport(
            Auth::id(),
            $validated
        );

        // Load relationships for response
        $report->load(['user', 'emergencyType']);

        return response()->json([
            'status' => 'success',
            'message' => 'Emergency report submitted successfully',
            'data' => $report
        ], 201);
    }

    // List all reports for the authenticated user
    public function index(Request $request)
    {
        $reports = $this->emergencyReportService->getUserReports(Auth::id());
        
        // Format reports with full image URLs
        $formattedReports = $reports->map(function ($report) use ($request) {
            $reportArray = $report->toArray();
            
            // Add full image URL if image exists
            if ($report->image) {
                $baseUrl = $request->getSchemeAndHttpHost();
                $reportArray['image_url'] = $baseUrl . '/storage/' . $report->image;
            }
            
            return $reportArray;
        });
        
        return response()->json([
            'status' => 'success',
            'data' => $formattedReports
        ]);
    }

    // Get a single report
    public function show($id)
    {
        $report = EmergencyReport::with(['user', 'emergencyType'])
            ->where('user_id', Auth::id())
            ->where('id', $id)
            ->notDeleted()
            ->firstOrFail();

        return response()->json([
            'status' => 'success',
            'data' => $report
        ]);
    }

    // Update a report
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'description' => 'sometimes|required|string',
            'location' => 'sometimes|required|string',
            'image' => 'nullable|image|max:5120',
        ]);

        $report = EmergencyReport::where('user_id', Auth::id())
            ->where('id', $id)
            ->where('status', 'pending')
            ->notDeleted()
            ->firstOrFail();

        if (isset($validated['description'])) {
            $report->description = $validated['description'];
        }

        if (isset($validated['location'])) {
            $report->location = $validated['location'];
        }

        $report->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Report updated successfully',
            'data' => $report->load(['user', 'emergencyType'])
        ]);
    }

    // Cancel a pending report
    public function cancel($id)
    {
        $result = $this->emergencyReportService->cancelReport($id, Auth::id());
        return response()->json([
            'status' => 'success',
            'message' => 'Emergency report cancelled successfully',
            'data' => $result
        ]);
    }

    // Delete a report
    public function destroy($id)
    {
        $this->emergencyReportService->deleteReport($id);
        return response()->json([
            'status' => 'success',
            'message' => 'Emergency report deleted successfully'
        ]);
    }
} 