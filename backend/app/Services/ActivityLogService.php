<?php

namespace App\Services;

use App\Models\ActivityLog;
use Illuminate\Database\Eloquent\Collection;

class ActivityLogService
{
    public function logActivity($subjectId, $eventType, $description, $metadata = null, $subjectType = 'App\Models\Admin')
    {
        return ActivityLog::create([
            'subject_id' => $subjectId,
            'subject_type' => $subjectType,
            'event_type' => $eventType,
            'description' => $description,
            'metadata' => $metadata
        ]);
    }

    public function getRecentActivities($limit = 20)
    {
        return ActivityLog::with('subject')
            ->latest()
            ->take($limit)
            ->get();
    }

    public function getUserActivities($userId, $limit = 20)
    {
        return ActivityLog::where('subject_id', $userId)
            ->where('subject_type', 'App\Models\User')
            ->latest()
            ->take($limit)
            ->get();
    }

    public function getAdminActivities($adminId, $limit = 20)
    {
        return ActivityLog::where('subject_id', $adminId)
            ->where('subject_type', 'App\Models\Admin')
            ->latest()
            ->take($limit)
            ->get();
    }

    public function getActivitiesByType($eventType, $limit = 20)
    {
        return ActivityLog::where('event_type', $eventType)
            ->with('subject')
            ->latest()
            ->take($limit)
            ->get();
    }

    public function searchActivities($query, $limit = 20)
    {
        return ActivityLog::where('description', 'like', "%{$query}%")
            ->orWhere('event_type', 'like', "%{$query}%")
            ->with('subject')
            ->latest()
            ->take($limit)
            ->get();
    }

    public function clearOldActivities($days = 30)
    {
        return ActivityLog::where('created_at', '<', now()->subDays($days))->delete();
    }
} 