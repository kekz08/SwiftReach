<?php

namespace App\Notifications;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class UserRegistrationNotification extends Notification implements ShouldQueue
{
    use Queueable;

    protected $user;

    public function __construct(User $user)
    {
        $this->user = $user;
    }

    public function via($notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail($notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Welcome to SwiftReach')
            ->greeting('Hello ' . $this->user->name . '!')
            ->line('Welcome to SwiftReach Emergency Response System.')
            ->line('Your account has been successfully created.')
            ->line('Department: ' . $this->user->department)
            ->line('Position: ' . $this->user->position)
            ->action('Login to Your Account', url('/login'));
    }

    public function toArray($notifiable): array
    {
        return [
            'type' => 'user_registration',
            'title' => 'Welcome to SwiftReach',
            'message' => 'Your account has been successfully created.',
            'data' => [
                'user_id' => $this->user->id,
                'name' => $this->user->name,
                'email' => $this->user->email
            ]
        ];
    }
} 