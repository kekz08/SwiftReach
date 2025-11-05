<?php

namespace App\Notifications;

use App\Models\CampusAlert;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class CampusAlertNotification extends Notification implements ShouldQueue
{
    use Queueable;

    protected $campusAlert;

    public function __construct(CampusAlert $campusAlert)
    {
        $this->campusAlert = $campusAlert;
    }

    public function via($notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail($notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Campus Alert: ' . $this->campusAlert->title)
            ->line($this->campusAlert->message)
            ->line('Severity: ' . $this->campusAlert->severity)
            ->line('Location: ' . $this->campusAlert->location)
            ->line('Expires: ' . $this->campusAlert->expires_at);
    }

    public function toArray($notifiable): array
    {
        return [
            'type' => 'campus_alert',
            'title' => $this->campusAlert->title,
            'message' => $this->campusAlert->message,
            'data' => [
                'alert_id' => $this->campusAlert->id,
                'severity' => $this->campusAlert->severity,
                'location' => $this->campusAlert->location,
                'expires_at' => $this->campusAlert->expires_at
            ]
        ];
    }
} 