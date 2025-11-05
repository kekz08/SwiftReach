<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        // Get notifications for admins or system-wide notifications
        $notifications = Notification::where(function ($query) {
                $query->where('type', 'admin_notification')
                    ->orWhere('notifiable_type', 'App\Models\Admin');
            })
            ->latest()
            ->take(20)
            ->get();

        return response()->json($notifications);
    }

    public function markAsRead(Request $request)
    {
        $admin = $request->user();
        
        Notification::where('notifiable_type', 'App\Models\Admin')
            ->where('notifiable_id', $admin->id)
            ->where('is_read', false)
            ->update(['is_read' => true]);

        return response()->json(['message' => 'All notifications marked as read']);
    }

    public function destroy($id)
    {
        $notification = Notification::findOrFail($id);
        $notification->delete();

        return response()->json(['message' => 'Notification deleted successfully']);
    }
} 