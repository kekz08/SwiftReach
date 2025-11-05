<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ActivityLog extends Model
{
    protected $fillable = [
        'event_type',
        'description',
        'subject_id',
        'subject_type',
        'emergency_report_id',
        'campus_alert_id',
        'metadata'
    ];

    protected $casts = [
        'metadata' => 'array'
    ];

    // Polymorphic relationship - can be User or Admin
    public function subject()
    {
        return $this->morphTo();
    }

    public function emergencyReport()
    {
        return $this->belongsTo(EmergencyReport::class);
    }

    public function campusAlert()
    {
        return $this->belongsTo(CampusAlert::class);
    }
} 