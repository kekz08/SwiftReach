<?php

/**
 * Quick SMS Test Script
 * Run this with: php test-sms.php
 */

require __DIR__.'/vendor/autoload.php';

$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Services\SmsService;

// Get your phone number (replace with your actual number)
$phoneNumber = 'YOUR_PHONE_NUMBER_HERE'; // e.g., '09123456789' or '+639123456789'

// Test message
$message = 'Test message from SwiftReach. This is a test SMS.';

echo "Testing Semaphore SMS...\n";
echo "Phone Number: {$phoneNumber}\n";
echo "Message: {$message}\n\n";

$smsService = new SmsService();
$result = $smsService->sendSms($phoneNumber, $message);

echo "Result:\n";
print_r($result);

if ($result['success']) {
    echo "\n✓ SMS was sent successfully! Check your phone.\n";
} else {
    echo "\n✗ SMS failed: {$result['message']}\n";
    echo "Check the logs at storage/logs/laravel.log for more details.\n";
}

