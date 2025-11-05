<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->string('event_type'); // user_registered, user_login, user_logout, report_submitted, 
                                         // report_cancelled, report_accepted, report_rejected, 
                                         // report_resolved, campus_alert_sent, admin_login, 
                                         // admin_logout, admin_viewed_reports
            $table->text('description');
            $table->morphs('subject'); // For both users and admins
            $table->foreignId('emergency_report_id')->nullable()->constrained()->onDelete('set null');
            $table->foreignId('campus_alert_id')->nullable()->constrained()->onDelete('set null');
            $table->json('metadata')->nullable(); // Additional data like status changes, timestamps, etc.
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activity_logs');
    }
}; 