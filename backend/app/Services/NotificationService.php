<?php

namespace App\Services;

use App\Mail\CampusAlertMail;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Support\Facades\Mail;

class NotificationService
{
    protected $smsService;

    public function __construct(SmsService $smsService = null)
    {
        $this->smsService = $smsService ?? new SmsService();
    }

    public function createNotification($userId, $type, $message, $data = null)
    {
        return Notification::create([
            'user_id' => $userId,
            'type' => $type,
            'message' => $message,
            'data' => $data
        ]);
    }

    public function createAdminNotification($type, $message, $data = null)
    {
        return Notification::create([
            'type' => $type,
            'message' => $message,
            'data' => $data
        ]);
    }

    public function sendCampusAlert($alert, $users)
    {
        $deliveryMethods = $alert->delivery_methods ?? [];
        
        // Log start of email sending process
        if (function_exists('logger') && in_array('email', $deliveryMethods)) {
            logger()->info('Starting campus alert email sending process', [
                'alert_id' => $alert->id,
                'total_users' => $users->count(),
                'users_with_email' => $users->filter(function($user) {
                    return !empty($user->email);
                })->count()
            ]);
        }
        
        $emailSentCount = 0;
        $emailErrorCount = 0;
        $smsSentCount = 0;
        $smsErrorCount = 0;
        
        // Log start of SMS sending process
        if (function_exists('logger') && in_array('sms', $deliveryMethods)) {
            logger()->info('Starting campus alert SMS sending process', [
                'alert_id' => $alert->id,
                'total_users' => $users->count(),
                'users_with_phone' => $users->filter(function($user) {
                    return !empty($user->personal_contact_number) || !empty($user->contact_number);
                })->count()
            ]);
        }
        
        foreach ($users as $user) {
            // Create mobile app notification
            if (in_array('mobile_app', $deliveryMethods) || in_array('mobileApp', $deliveryMethods)) {
                try {
                    $this->createNotification(
                        $user->id,
                        'campus_alert',
                        $alert->title,
                        [
                            'alert_id' => $alert->id,
                            'message' => $alert->message
                        ]
                    );
                } catch (\Exception $e) {
                    if (function_exists('logger')) {
                        logger()->error('Failed to create mobile notification for user', [
                            'user_id' => $user->id,
                            'error' => $e->getMessage()
                        ]);
                    }
                }
            }

            // Send email notification
            if (in_array('email', $deliveryMethods)) {
                if (empty($user->email)) {
                    // Log users without email addresses
                    if (function_exists('logger')) {
                        logger()->warning('User has no email address, skipping', [
                            'user_id' => $user->id,
                            'username' => $user->username ?? 'N/A'
                        ]);
                    }
                    continue;
                }
                
                try {
                    // Send email to user - works with 'log', 'smtp', etc. (but not 'array' which is for testing)
                    $mailMailer = config('mail.default');
                    if ($mailMailer && $mailMailer !== 'array') {
                        Mail::to($user->email)->send(new CampusAlertMail($alert));
                        $emailSentCount++;
                        
                        // Log successful email sending for debugging
                        if (function_exists('logger')) {
                            logger()->info('Campus alert email sent to user', [
                                'user_id' => $user->id,
                                'user_email' => $user->email,
                                'user_name' => $user->full_name ?? $user->username ?? 'N/A',
                                'alert_id' => $alert->id,
                                'mail_mailer' => $mailMailer
                            ]);
                        }
                    } else {
                        // Log if mail is not configured properly
                        if (function_exists('logger')) {
                            logger()->warning('Email not sent - mail mailer not configured', [
                                'user_id' => $user->id,
                                'user_email' => $user->email,
                                'mail_mailer' => $mailMailer
                            ]);
                        }
                    }
                } catch (\Exception $e) {
                    $emailErrorCount++;
                    // Log error but don't break the process
                    if (function_exists('logger')) {
                        logger()->error('Failed to send campus alert email to user', [
                            'user_id' => $user->id,
                            'user_email' => $user->email,
                            'error' => $e->getMessage(),
                            'trace' => $e->getTraceAsString()
                        ]);
                    }
                }
            }

            // Send SMS notification (only to students, using personal contact number)
            if (in_array('sms', $deliveryMethods)) {
                // Use personal_contact_number for alerts (students only, not guardians)
                $phoneNumber = $user->personal_contact_number ?? $user->contact_number;
                
                if (empty($phoneNumber)) {
                    // Log users without phone numbers
                    if (function_exists('logger')) {
                        logger()->warning('User has no phone number, skipping SMS', [
                            'user_id' => $user->id,
                            'username' => $user->username ?? 'N/A'
                        ]);
                    }
                    continue;
                }
                
                try {
                    // Format SMS message with alert title and message
                    // Remove emoji to avoid carrier issues, use plain text instead
                    $smsMessage = "Campus Alert: {$alert->title}\n\n{$alert->message}\n\nSwiftReach";
                    
                    // Truncate message if too long (SMS limit is typically 160 characters, but can be longer)
                    // We'll allow up to 1000 characters and let the provider handle concatenation
                    if (strlen($smsMessage) > 1000) {
                        $smsMessage = substr($smsMessage, 0, 997) . '...';
                    }
                    
                    // Log before sending
                    logger()->info('Attempting to send SMS to user', [
                        'user_id' => $user->id,
                        'phone_number' => $phoneNumber,
                        'phone_number_raw' => $phoneNumber,
                        'user_name' => $user->full_name ?? $user->username ?? 'N/A',
                        'alert_id' => $alert->id
                    ]);
                    
                    $result = $this->smsService->sendSms($phoneNumber, $smsMessage);
                    
                    // Log the result
                    logger()->info('SMS send result', [
                        'user_id' => $user->id,
                        'phone_number' => $phoneNumber,
                        'success' => $result['success'] ?? false,
                        'message' => $result['message'] ?? 'No message',
                        'provider' => $result['provider'] ?? 'unknown',
                        'error_code' => $result['error_code'] ?? null
                    ]);
                    
                    if ($result['success']) {
                        $smsSentCount++;
                        if (function_exists('logger')) {
                        logger()->info('Campus alert SMS sent to user', [
                            'user_id' => $user->id,
                            'phone_number' => $phoneNumber,
                            'user_name' => $user->full_name ?? $user->username ?? 'N/A',
                            'alert_id' => $alert->id,
                            'provider' => $result['provider'] ?? 'unknown'
                        ]);
                        }
                    } else {
                        $smsErrorCount++;
                        if (function_exists('logger')) {
                            logger()->warning('Failed to send campus alert SMS to user', [
                                'user_id' => $user->id,
                                'phone_number' => $phoneNumber,
                                'error' => $result['message'] ?? 'Unknown error',
                                'error_code' => $result['error_code'] ?? null,
                                'provider' => $result['provider'] ?? 'unknown'
                            ]);
                        }
                    }
                } catch (\Exception $e) {
                    $smsErrorCount++;
                    if (function_exists('logger')) {
                        logger()->error('Exception while sending SMS to user', [
                            'user_id' => $user->id,
                            'phone_number' => $phoneNumber,
                            'error' => $e->getMessage(),
                            'trace' => $e->getTraceAsString()
                        ]);
                    }
                }
            }
        }
        
        // Log summary for email
        if (function_exists('logger') && in_array('email', $deliveryMethods)) {
            logger()->info('Campus alert email sending completed', [
                'alert_id' => $alert->id,
                'emails_sent' => $emailSentCount,
                'emails_failed' => $emailErrorCount,
                'total_users_processed' => $users->count()
            ]);
        }
        
        // Log summary for SMS
        if (function_exists('logger') && in_array('sms', $deliveryMethods)) {
            logger()->info('Campus alert SMS sending completed', [
                'alert_id' => $alert->id,
                'sms_sent' => $smsSentCount,
                'sms_failed' => $smsErrorCount,
                'total_users_processed' => $users->count()
            ]);
        }
    }

    public function markAsRead($notificationId)
    {
        $notification = Notification::findOrFail($notificationId);
        $notification->update(['is_read' => true]);
        return $notification;
    }

    public function markAllAsRead($userId = null)
    {
        $query = Notification::query();
        
        if ($userId) {
            $query->where('user_id', $userId);
        }

        return $query->where('is_read', false)
            ->update(['is_read' => true]);
    }

    public function getUnreadCount($userId = null)
    {
        $query = Notification::query();
        
        if ($userId) {
            $query->where('user_id', $userId);
        }

        return $query->where('is_read', false)->count();
    }
} 