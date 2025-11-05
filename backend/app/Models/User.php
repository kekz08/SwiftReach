<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'username',
        'full_name',
        'email',
        'password',
        'contact_person',
        'contact_number',
        'personal_contact_person',
        'personal_contact_number',
        'guardian_contact_person',
        'guardian_contact_number',
        'guardian_address',
        'address',
        'profile_picture',
        'role',
        'google_id',
        'email_verified_at'
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    protected $appends = ['profile_picture_url'];

    /**
     * Get the full URL for the profile picture
     */
    public function getProfilePictureUrlAttribute()
    {
        if (!$this->profile_picture) {
            return null;
        }

        // If it's already a full URL, use it as is
        if (str_starts_with($this->profile_picture, 'http')) {
            return $this->profile_picture;
        }

        // Add /storage/ prefix if not already present
        $path = str_starts_with($this->profile_picture, 'storage/') 
            ? $this->profile_picture 
            : 'storage/' . $this->profile_picture;
        
        return asset($path);
    }

    public function emergencyReports()
    {
        return $this->hasMany(EmergencyReport::class);
    }

    public function notifications()
    {
        return $this->hasMany(Notification::class);
    }

    public function activityLogs()
    {
        return $this->hasMany(ActivityLog::class);
    }
}
