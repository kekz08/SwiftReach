<?php

namespace App\Traits;

use App\Models\ActivityLog;

trait LogsActivity
{
    protected function logActivity($subjectId, $eventType, $description, $metadata = null, $subjectType = 'App\Models\User')
    {
        ActivityLog::create([
            'subject_id' => $subjectId,
            'subject_type' => $subjectType,
            'event_type' => $eventType,
            'description' => $description,
            'metadata' => $metadata
        ]);
    }

    protected function logUserActivity($user, $eventType, $description, $metadata = null)
    {
        $this->logActivity($user->id, $eventType, $description, $metadata, 'App\Models\User');
    }
} 