<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->string('type'); // user_notification or admin_notification
            $table->text('message');
            $table->morphs('notifiable'); // For both users and admins
            $table->boolean('is_read')->default(false);
            $table->json('data')->nullable(); // Additional data like report_id, alert_id, etc.
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
}; 