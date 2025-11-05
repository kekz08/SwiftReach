<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EmergencyReport extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'emergency_type_id',
        'description',
        'location',
        'image',
        'gdrive_link',
        'status',
        'is_deleted',
    ];

    protected $casts = [
        'is_deleted' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    protected $appends = ['image_url'];

    /**
     * Get the full URL for the report image
     */
    public function getImageUrlAttribute()
    {
        if (!$this->image) {
            return null;
        }

        // If it's already a full URL, use it as is
        if (str_starts_with($this->image, 'http')) {
            return $this->image;
        }

        // Add /storage/ prefix if not already present
        $path = str_starts_with($this->image, 'storage/') 
            ? $this->image 
            : 'storage/' . $this->image;
        
        return asset($path);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function emergencyType()
    {
        return $this->belongsTo(EmergencyType::class);
    }

    // Scope to exclude soft deleted reports
    public function scopeNotDeleted($query)
    {
        return $query->where('is_deleted', false);
    }
} 