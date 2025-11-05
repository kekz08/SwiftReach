<?php

namespace App\Events;

use App\Models\EmergencyReport;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class EmergencyReportSubmitted implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $emergencyReport;

    public function __construct(EmergencyReport $emergencyReport)
    {
        $this->emergencyReport = $emergencyReport;
    }

    public function broadcastOn()
    {
        return new PrivateChannel('emergency-reports');
    }

    public function broadcastWith()
    {
        return [
            'id' => $this->emergencyReport->id,
            'type' => $this->emergencyReport->type,
            'description' => $this->emergencyReport->description,
            'location' => $this->emergencyReport->location,
            'user' => $this->emergencyReport->user->name,
            'created_at' => $this->emergencyReport->created_at
        ];
    }
} 