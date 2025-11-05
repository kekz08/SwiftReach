<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\CampusAlert;
use App\Models\Admin;

class CampusAlertSeeder extends Seeder
{
    public function run(): void
    {
        // Get admin user
        $admin = Admin::first();

        if (!$admin) {
            $this->command->warn('Please seed Admin first!');
            return;
        }

        $alertTitles = [
            'Campus Maintenance Notice',
            'Emergency Drill Scheduled',
            'Weather Alert',
            'Security Update',
            'Library Closure',
            'Parking Lot Maintenance',
            'Cafeteria Special Hours',
            'Sports Complex Renovation',
            'Registration Deadline Reminder',
            'Health Advisory',
            'Power Outage Notice',
            'Water Interruption Alert',
            'Internet Connectivity Issue',
            'Class Cancellation',
            'Event Postponement',
            'Exam Schedule Update',
            'Scholarship Application Open',
            'Graduation Ceremony Information',
            'New Building Opening',
            'Student Organization Meeting',
            'Campus Safety Reminder',
            'Transportation Service Update',
            'IT System Maintenance',
            'Library Extended Hours',
            'Student Services Available',
        ];

        $alertMessages = [
            'The main library will be closed for maintenance this weekend. Please plan accordingly.',
            'An emergency evacuation drill will be conducted on Friday at 2 PM. Please follow all safety protocols.',
            'Heavy rain expected this afternoon. Stay indoors and avoid low-lying areas.',
            'Enhanced security measures are now in effect. Please carry your ID at all times.',
            'The library will be closed for system updates. Online resources remain available.',
            'Parking Lot A will be closed for resurfacing. Please use alternative parking areas.',
            'The cafeteria will have special extended hours during exam week.',
            'The sports complex will undergo renovations starting next month.',
            'Registration deadline for the next semester is approaching. Please complete your enrollment.',
            'Health advisory: Please maintain proper hygiene and report any symptoms immediately.',
            'Scheduled power outage in Building A from 2 PM to 4 PM tomorrow.',
            'Water interruption in Building B and C from 8 AM to 12 PM today.',
            'Temporary internet connectivity issues in the Engineering Building. IT team is working on it.',
            'Classes scheduled for tomorrow afternoon have been cancelled due to weather conditions.',
            'The campus festival has been postponed to next month. New date will be announced soon.',
            'Exam schedule has been updated. Please check the student portal for the latest information.',
            'Scholarship applications are now open. Deadline is next Friday.',
            'Graduation ceremony information and requirements have been posted on the website.',
            'The new Science Building will open next Monday. All classes will resume as scheduled.',
            'Student organization meeting will be held this Friday at 3 PM in the Student Center.',
            'Campus safety reminder: Always lock your vehicles and report suspicious activities.',
            'Shuttle service schedule has been updated. New routes are available on the website.',
            'IT system maintenance will be performed this Sunday from 12 AM to 6 AM.',
            'Library will have extended hours during finals week. Open until 10 PM.',
            'Student services including counseling and academic support are available. Schedule your appointment.',
        ];

        $deliveryMethodOptions = [
            ['email', 'mobileApp'],
            ['sms', 'email', 'mobileApp'],
            ['sms', 'mobileApp'],
            ['email', 'mobileApp'],
            ['sms', 'email'],
        ];

        // Create 50 campus alerts
        for ($i = 0; $i < 50; $i++) {
            CampusAlert::create([
                'admin_id' => $admin->id,
                'title' => $alertTitles[array_rand($alertTitles)] . ($i > count($alertTitles) ? ' - ' . ($i + 1) : ''),
                'message' => $alertMessages[array_rand($alertMessages)] . ' ' . fake()->sentence(),
                'delivery_methods' => $deliveryMethodOptions[array_rand($deliveryMethodOptions)],
                'created_at' => now()->subDays(rand(0, 90)),
            ]);
        }

        $this->command->info('50 campus alerts seeded successfully!');
    }
}

