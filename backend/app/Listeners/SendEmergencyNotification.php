<?php

namespace App\Listeners;

use App\Events\EmergencyReportSubmitted;
use App\Services\NotificationService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;

class SendEmergencyNotification implements ShouldQueue
{
    use InteractsWithQueue;

    protected $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    public function handle(EmergencyReportSubmitted $event)
    {
        $report = $event->emergencyReport;

        // Notify admins
        $this->notificationService->notifyAdmins(
            'New Emergency Report',
            "New emergency report submitted: {$report->type} at {$report->location}",
            'emergency_report',
            ['report_id' => $report->id]
        );

        // Notify nearby users if needed
        if ($report->type === 'fire' || $report->type === 'medical') {
            $this->notificationService->notifyNearbyUsers(
                $report->latitude,
                $report->longitude,
                'Emergency Alert',
                "Emergency situation reported nearby: {$report->type}",
                'emergency_alert',
                ['report_id' => $report->id]
            );
        }
    }
} 