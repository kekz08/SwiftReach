<?php

namespace App\Listeners;

use App\Events\CampusAlertCreated;
use App\Services\NotificationService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;

class SendCampusAlertNotification implements ShouldQueue
{
    use InteractsWithQueue;

    protected $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    public function handle(CampusAlertCreated $event)
    {
        $alert = $event->campusAlert;

        // Notify all users
        $this->notificationService->notifyAllUsers(
            $alert->title,
            $alert->message,
            'campus_alert',
            [
                'alert_id' => $alert->id,
                'severity' => $alert->severity,
                'location' => $alert->location
            ]
        );

        // Send SMS notifications for high severity alerts
        if ($alert->severity === 'high') {
            $this->notificationService->sendSMSNotifications(
                $alert->title,
                $alert->message
            );
        }
    }
} 