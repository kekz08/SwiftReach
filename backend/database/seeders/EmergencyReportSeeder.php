<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\EmergencyReport;
use App\Models\User;
use App\Models\EmergencyType;
use Illuminate\Support\Facades\DB;

class EmergencyReportSeeder extends Seeder
{
    public function run(): void
    {
        // Get all users and emergency types
        $users = User::all();
        $emergencyTypes = EmergencyType::all();

        if ($users->isEmpty() || $emergencyTypes->isEmpty()) {
            $this->command->warn('Please seed Users and EmergencyTypes first!');
            return;
        }

        $statuses = ['pending', 'in_progress', 'resolved', 'rejected'];
        $locations = [
            'Main Building - Room 201',
            'Library - 2nd Floor',
            'Gymnasium',
            'Science Laboratory',
            'Cafeteria',
            'Parking Lot A',
            'Administration Office',
            'Student Dormitory - Block A',
            'Engineering Building',
            'Sports Complex'
        ];

        $descriptions = [
            'Urgent medical attention required.',
            'Smoke detected in the area.',
            'Suspicious individual spotted.',
            'Student feeling unwell.',
            'Equipment malfunction causing safety concern.',
            'Loud disturbance reported.',
            'Chemical spill in the laboratory.',
            'Emergency evacuation needed.',
            'Student injured during physical activity.',
            'Missing person reported.'
        ];

        // Create 50 sample emergency reports
        for ($i = 0; $i < 50; $i++) {
            EmergencyReport::create([
                'user_id' => $users->random()->id,
                'emergency_type_id' => $emergencyTypes->random()->id,
                'description' => $descriptions[array_rand($descriptions)] . ' ' . fake()->sentence(),
                'location' => $locations[array_rand($locations)],
                'status' => $statuses[array_rand($statuses)],
                'is_deleted' => false,
                'created_at' => now()->subDays(rand(0, 60)),
                'updated_at' => now()->subDays(rand(0, 30))
            ]);
        }

        $this->command->info('50 emergency reports seeded successfully!');
    }
}

