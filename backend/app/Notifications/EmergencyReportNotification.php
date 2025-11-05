<?php

namespace App\Notifications;

use App\Models\EmergencyReport;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class EmergencyReportNotification extends Notification implements ShouldQueue
{
    use Queueable;

    protected $emergencyReport;

    public function __construct(EmergencyReport $emergencyReport)
    {
        $this->emergencyReport = $emergencyReport;
    }

    public function via($notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail($notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('New Emergency Report')
            ->line('A new emergency report has been submitted.')
            ->line('Type: ' . $this->emergencyReport->type)
            ->line('Location: ' . $this->emergencyReport->location)
            ->line('Description: ' . $this->emergencyReport->description)
            ->action('View Report', url('/admin/reports/' . $this->emergencyReport->id));
    }

    public function toArray($notifiable): array
    {
        return [
            'type' => 'emergency_report',
            'title' => 'New Emergency Report',
            'message' => "New emergency report submitted: {$this->emergencyReport->type} at {$this->emergencyReport->location}",
            'data' => [
                'report_id' => $this->emergencyReport->id,
                'type' => $this->emergencyReport->type,
                'location' => $this->emergencyReport->location
            ]
        ];
    }
} 