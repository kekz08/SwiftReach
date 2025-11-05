<?php

namespace App\Services;

use App\Models\EmergencyReport;
use App\Models\Notification;
use App\Traits\LogsActivity;

class EmergencyReportService
{
    use LogsActivity;

    public function createReport($userId, $data)
    {
        // Handle image upload if present
        $imagePath = null;
        if (isset($data['image']) && $data['image']) {
            $image = $data['image'];
            $filename = time() . '_' . $image->getClientOriginalName();
            // Use 'public' disk explicitly to save to storage/app/public/emergency_reports
            $image->storeAs('emergency_reports', $filename, 'public');
            // Store only 'emergency_reports/filename' - the /storage/ prefix is added by the public symlink
            $imagePath = 'emergency_reports/' . $filename;
        }

        $report = EmergencyReport::create([
            'user_id' => $userId,
            'emergency_type_id' => $data['emergency_type_id'],
            'description' => $data['description'],
            'location' => $data['location'],
            'image' => $imagePath,
            'gdrive_link' => $data['gdrive_link'] ?? null,
            'status' => 'pending'
        ]);

        // Create notification for admin
        Notification::create([
            'type' => 'admin_notification',
            'message' => "New emergency report submitted: {$report->emergencyType->name}",
            'data' => json_encode(['report_id' => $report->id]),
            'notifiable_type' => 'App\Models\Admin',
            'notifiable_id' => 1
        ]);

        // Log activity
        $this->logActivity(
            $userId,
            'emergency_report_created',
            "User submitted emergency report: {$report->emergencyType->name}",
            ['report_id' => $report->id]
        );

        return $report;
    }

    public function updateStatus($reportId, $newStatus)
    {
        $report = EmergencyReport::with('emergencyType')->findOrFail($reportId);
        $oldStatus = $report->status;

        $report->update([
            'status' => $newStatus
        ]);

        // Get emergency type name for better notification message
        $emergencyTypeName = $report->emergencyType->name ?? 'Emergency';

        // Create notification for user with more descriptive message
        $message = match($newStatus) {
            'in_progress' => "Your {$emergencyTypeName} report has been accepted and is now being handled by our team.",
            'resolved' => "Your {$emergencyTypeName} report has been successfully resolved. Thank you for reporting.",
            'rejected' => "Your {$emergencyTypeName} report has been reviewed and rejected. Please contact support if you have questions.",
            default => "Your {$emergencyTypeName} report status has been updated to: {$newStatus}"
        };

        Notification::create([
            'notifiable_id' => $report->user_id,
            'notifiable_type' => 'App\Models\User',
            'type' => 'report_status_update',
            'message' => $message,
            'data' => json_encode([
                'report_id' => $report->id,
                'emergency_type' => $emergencyTypeName,
                'old_status' => $oldStatus,
                'new_status' => $newStatus
            ])
        ]);

        // Log activity
        $this->logActivity(
            auth()->id(),
            'report_status_updated',
            "Emergency report status updated from {$oldStatus} to {$newStatus}",
            ['report_id' => $report->id]
        );

        return $report;
    }

    public function cancelReport($reportId, $userId)
    {
        $report = EmergencyReport::where('user_id', $userId)
            ->where('id', $reportId)
            ->where('status', 'pending')
            ->firstOrFail();

        $report->update([
            'is_deleted' => true
        ]);

        // Create notification for admin
        Notification::create([
            'type' => 'admin_notification',
            'message' => "Emergency report cancelled: {$report->emergencyType->name}",
            'data' => json_encode(['report_id' => $report->id]),
            'notifiable_type' => 'App\Models\Admin',
            'notifiable_id' => 1
        ]);

        // Log activity
        $this->logActivity(
            $userId,
            'report_cancelled',
            "User cancelled emergency report",
            ['report_id' => $report->id]
        );

        return $report;
    }

    // Dashboard statistics methods
    public function getTotalReports()
    {
        return EmergencyReport::notDeleted()->count();
    }

    public function getUserReports($userId)
    {
        return EmergencyReport::with(['user', 'emergencyType'])
            ->where('user_id', $userId)
            ->notDeleted()
            ->orderBy('created_at', 'desc')
            ->get();
    }

    public function getPendingReportsCount()
    {
        return EmergencyReport::notDeleted()->where('status', 'pending')->count();
    }

    public function getResolvedReportsCount()
    {
        return EmergencyReport::notDeleted()->where('status', 'resolved')->count();
    }

    public function getActiveAlertsCount()
    {
        return EmergencyReport::notDeleted()->whereIn('status', ['pending', 'in_progress'])->count();
    }

    public function getReportsByType()
    {
        return EmergencyReport::notDeleted()
            ->selectRaw('emergency_type_id, count(*) as count')
            ->groupBy('emergency_type_id')
            ->with('emergencyType')
            ->get()
            ->mapWithKeys(function ($item) {
                return [$item->emergencyType->name ?? 'Unknown' => $item->count];
            });
    }

    public function getReportsByStatus()
    {
        return EmergencyReport::notDeleted()
            ->selectRaw('status, count(*) as count')
            ->groupBy('status')
            ->get()
            ->pluck('count', 'status');
    }

    public function getRecentReports($limit = 10)
    {
        return EmergencyReport::notDeleted()
            ->with(['user', 'emergencyType'])
            ->latest()
            ->take($limit)
            ->get();
    }

    public function getAllReports($filters = [])
    {
        $query = EmergencyReport::notDeleted()
            ->with(['user', 'emergencyType']);

        // Apply status filter
        if (isset($filters['status']) && !empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        // Apply emergency type filter
        if (isset($filters['type']) && !empty($filters['type'])) {
            $query->where('emergency_type_id', $filters['type']);
        }

        // Apply date range filters
        if (isset($filters['date_from']) && !empty($filters['date_from'])) {
            $query->whereDate('created_at', '>=', $filters['date_from']);
        }

        if (isset($filters['date_to']) && !empty($filters['date_to'])) {
            $query->whereDate('created_at', '<=', $filters['date_to']);
        }

        return $query->latest()->get();
    }

    public function updateReportStatus($reportId, $status, $adminNotes = null)
    {
        $report = EmergencyReport::with('emergencyType')->findOrFail($reportId);
        $oldStatus = $report->status;

        $updateData = ['status' => $status];
        
        // Note: If your emergency_reports table has an admin_notes column, uncomment this:
        // if ($adminNotes !== null) {
        //     $updateData['admin_notes'] = $adminNotes;
        // }

        $report->update($updateData);

        // Get emergency type name for better notification message
        $emergencyTypeName = $report->emergencyType->name ?? 'Emergency';

        // Create notification for the user with more descriptive message
        $message = match($status) {
            'in_progress' => "Your {$emergencyTypeName} report has been accepted and is now being handled by our team.",
            'resolved' => "Your {$emergencyTypeName} report has been successfully resolved. Thank you for reporting.",
            'rejected' => "Your {$emergencyTypeName} report has been reviewed and rejected. Please contact support if you have questions.",
            'pending' => "Your {$emergencyTypeName} report is pending review.",
            default => "Your {$emergencyTypeName} report status has been updated to: {$status}"
        };

        Notification::create([
            'type' => 'report_status_update',
            'message' => $message,
            'data' => json_encode([
                'report_id' => $report->id,
                'emergency_type' => $emergencyTypeName,
                'old_status' => $oldStatus,
                'new_status' => $status
            ]),
            'notifiable_type' => 'App\Models\User',
            'notifiable_id' => $report->user_id
        ]);

        // Log activity
        $this->logActivity(
            $report->user_id,
            'report_status_updated',
            "Report status changed from {$oldStatus} to {$status}",
            ['report_id' => $report->id, 'old_status' => $oldStatus, 'new_status' => $status],
            'App\Models\User'
        );

        return $report->fresh(['user', 'emergencyType']);
    }

    public function deleteReport($reportId)
    {
        $report = EmergencyReport::findOrFail($reportId);
        
        // Soft delete by setting is_deleted to true
        $report->update(['is_deleted' => true]);

        // Log activity
        $this->logActivity(
            $report->user_id,
            'report_deleted',
            "Emergency report deleted",
            ['report_id' => $report->id],
            'App\Models\User'
        );

        return true;
    }

    public function getReportHistory($filters = [])
    {
        $query = EmergencyReport::notDeleted()
            ->with(['user', 'emergencyType'])
            ->whereIn('status', ['resolved', 'rejected'])
            ->select('*'); // Explicitly select all columns including image and gdrive_link

        // Apply status filter
        if (isset($filters['status']) && !empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        // Apply emergency type filter
        if (isset($filters['type']) && !empty($filters['type'])) {
            $query->where('emergency_type_id', $filters['type']);
        }

        // Apply user filter
        if (isset($filters['user_id']) && !empty($filters['user_id'])) {
            $query->where('user_id', $filters['user_id']);
        }

        // Apply location filter
        if (isset($filters['location']) && !empty($filters['location'])) {
            $query->where('location', 'LIKE', '%' . $filters['location'] . '%');
        }

        // Apply date range filters
        if (isset($filters['date_from']) && !empty($filters['date_from'])) {
            $query->whereDate('created_at', '>=', $filters['date_from']);
        }

        if (isset($filters['date_to']) && !empty($filters['date_to'])) {
            $query->whereDate('created_at', '<=', $filters['date_to']);
        }

        return $query->latest()->get();
    }

    public function getReportWithHistory($reportId)
    {
        return EmergencyReport::notDeleted()
            ->with(['user', 'emergencyType'])
            ->findOrFail($reportId);
    }

    public function exportReportHistory($filters = [])
    {
        $reports = $this->getReportHistory($filters);
        
        // Format for export
        return $reports->map(function ($report) {
            return [
                'id' => $report->id,
                'user' => $report->user->full_name ?? 'N/A',
                'type' => $report->emergencyType->name ?? 'N/A',
                'description' => $report->description,
                'location' => $report->location,
                'status' => $report->status,
                'created_at' => $report->created_at->format('Y-m-d H:i:s'),
                'updated_at' => $report->updated_at->format('Y-m-d H:i:s'),
            ];
        });
    }
} 