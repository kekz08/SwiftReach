<?php

namespace App\Events;

use App\Models\CampusAlert;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class CampusAlertCreated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $campusAlert;

    public function __construct(CampusAlert $campusAlert)
    {
        $this->campusAlert = $campusAlert;
    }

    public function broadcastOn()
    {
        return new Channel('campus-alerts');
    }

    public function broadcastWith()
    {
        return [
            'id' => $this->campusAlert->id,
            'title' => $this->campusAlert->title,
            'message' => $this->campusAlert->message,
            'severity' => $this->campusAlert->severity,
            'location' => $this->campusAlert->location,
            'created_at' => $this->campusAlert->created_at
        ];
    }
} 