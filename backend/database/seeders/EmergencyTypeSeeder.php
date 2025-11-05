<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class EmergencyTypeSeeder extends Seeder
{
    public function run()
    {
        $emergencyTypes = [
            'Medical Emergency',
            'Fire & Emergency',
            'Security Threats',
            'Natural Disaster',
            'Public Safety Hazard',
            'Sexual Assault & Harassment',
            'Laboratory & Chemical Hazards',
            'Student Unrest',
            'Missing Persons & Kidnapping'
        ];

        foreach ($emergencyTypes as $type) {
            DB::table('emergency_types')->insert([
                'name' => $type,
                'slug' => Str::slug($type),
                'created_at' => now(),
                'updated_at' => now()
            ]);
        }
    }
} 