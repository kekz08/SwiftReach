<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Carbon\Carbon;

class CampusAlertResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'message' => $this->message,
            'delivery_methods' => $this->delivery_methods,
            'created_at' => $this->created_at,
            'time_ago' => $this->getTimeAgo(),
            'admin' => new AdminResource($this->whenLoaded('admin')),
        ];
    }

    private function getTimeAgo(): string
    {
        $now = Carbon::now();
        $created = Carbon::parse($this->created_at);
        $diff = $now->diffInSeconds($created);

        if ($diff < 60) {
            return 'just now';
        } elseif ($diff < 3600) {
            $minutes = floor($diff / 60);
            return $minutes . ' minute' . ($minutes > 1 ? 's' : '') . ' ago';
        } elseif ($diff < 86400) {
            $hours = floor($diff / 3600);
            return $hours . ' hour' . ($hours > 1 ? 's' : '') . ' ago';
        } else {
            $days = floor($diff / 86400);
            return $days . ' day' . ($days > 1 ? 's' : '') . ' ago';
        }
    }
} 