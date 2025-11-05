<?php

namespace App\Services;

use App\Mail\CampusAlertMail;
use App\Models\Admin;
use App\Models\CampusAlert;
use App\Models\User;
use App\Traits\LogsActivity;
use Illuminate\Support\Facades\Mail;

class CampusAlertService
{
    use LogsActivity;

    protected $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    public function getAllAlerts()
    {
        return CampusAlert::latest()->get();
    }

    public function getActiveAlerts()
    {
        // Return all alerts - users should see all campus alerts sent to them
        return CampusAlert::latest()->get();
    }

    public function createAlert($title, $message, $deliveryMethods, $adminId)
    {
        $alert = CampusAlert::create([
            'admin_id' => $adminId,
            'title' => $title,
            'message' => $message,
            'delivery_methods' => $deliveryMethods
        ]);

        // Get all users
        $users = User::all();
        
        // Log how many users will receive the alert
        if (function_exists('logger')) {
            logger()->info('Sending campus alert to users', [
                'alert_id' => $alert->id,
                'total_users' => $users->count(),
                'delivery_methods' => $deliveryMethods
            ]);
        }

        // Send notifications based on delivery methods (wrap in try-catch to not break alert creation)
        try {
            $this->notificationService->sendCampusAlert($alert, $users);
        } catch (\Exception $e) {
            // Log error but don't break the process
            if (function_exists('logger')) {
                logger()->error('Failed to send campus alert notifications', [
                    'alert_id' => $alert->id,
                    'error' => $e->getMessage(),
                    'trace' => $e->getTraceAsString()
                ]);
            }
        }

        // Send email to admin if email delivery method is selected
        if (in_array('email', $deliveryMethods)) {
            try {
                $admin = Admin::find($adminId);
                if ($admin && !empty($admin->email)) {
                    // Send email to admin - works with 'log', 'smtp', etc. (but not 'array' which is for testing)
                    $mailMailer = config('mail.default');
                    if ($mailMailer && $mailMailer !== 'array') {
                        Mail::to($admin->email)->send(new CampusAlertMail($alert));
                        
                        // Log successful email sending for debugging
                        if (function_exists('logger')) {
                            logger()->info('Campus alert email sent to admin', [
                                'admin_id' => $adminId,
                                'admin_email' => $admin->email,
                                'alert_id' => $alert->id,
                                'mail_mailer' => $mailMailer
                            ]);
                        }
                    }
                }
            } catch (\Exception $e) {
                // Log error but don't break the process
                if (function_exists('logger')) {
                    logger()->error('Failed to send campus alert email to admin', [
                        'admin_id' => $adminId,
                        'error' => $e->getMessage(),
                        'trace' => $e->getTraceAsString()
                    ]);
                }
            }
        }

        // Log activity
        $this->logActivity(
            $adminId,
            'campus_alert_created',
            "Campus alert created: {$alert->title}",
            ['alert_id' => $alert->id],
            'App\Models\Admin'
        );

        return $alert;
    }

    public function updateAlert($alertId, $data)
    {
        $alert = CampusAlert::findOrFail($alertId);
        $alert->update($data);

        // Log activity
        $this->logActivity(
            $alert->admin_id,
            'campus_alert_updated',
            "Campus alert updated: {$alert->title}",
            ['alert_id' => $alert->id],
            'App\Models\Admin'
        );

        return $alert;
    }

    public function deleteAlert($alertId)
    {
        $alert = CampusAlert::findOrFail($alertId);
        
        // Log activity before deleting
        $this->logActivity(
            $alert->admin_id,
            'campus_alert_deleted',
            "Campus alert deleted: {$alert->title}",
            ['alert_id' => $alert->id],
            'App\Models\Admin'
        );

        $alert->delete();

        return true;
    }

    public function getRecentAlerts($limit = 10)
    {
        return CampusAlert::latest()
            ->take($limit)
            ->get();
    }

    public function searchAlerts($query)
    {
        return CampusAlert::where('title', 'like', "%{$query}%")
            ->orWhere('message', 'like', "%{$query}%")
            ->latest()
            ->get();
    }
} 