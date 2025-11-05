<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Create 50 users with @ssct.edu.ph emails
        $firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'James', 'Jessica', 'Robert', 'Amanda', 
                       'William', 'Ashley', 'Richard', 'Michelle', 'Joseph', 'Melissa', 'Thomas', 'Kimberly', 'Christopher', 'Lisa',
                       'Daniel', 'Nancy', 'Matthew', 'Betty', 'Anthony', 'Helen', 'Mark', 'Sandra', 'Donald', 'Donna',
                       'Steven', 'Carol', 'Paul', 'Ruth', 'Andrew', 'Sharon', 'Joshua', 'Laura', 'Kenneth', 'Emily',
                       'Kevin', 'Donna', 'Brian', 'Karen', 'George', 'Nancy', 'Timothy', 'Betty', 'Ronald', 'Lisa'];
        
        $lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
                      'Hernandez', 'Lopez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee',
                      'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young',
                      'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores', 'Green', 'Adams',
                      'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Carter', 'Roberts', 'Gomez', 'Phillips'];

        for ($i = 0; $i < 50; $i++) {
            $firstName = $firstNames[$i];
            $lastName = $lastNames[$i];
            $fullName = "$firstName $lastName";
            
            // Generate unique username and email
            $baseUsername = strtolower(str_replace(' ', '', $firstName . $lastName));
            $baseEmail = strtolower($firstName . '.' . $lastName . '@ssct.edu.ph');
            
            $username = $baseUsername;
            $email = $baseEmail;
            $counter = 0;
            
            // Ensure uniqueness
            while (User::where('username', $username)->exists() || User::where('email', $email)->exists()) {
                $counter++;
                $username = $baseUsername . $counter;
                $email = strtolower($firstName . '.' . $lastName . $counter . '@ssct.edu.ph');
            }

            User::create([
                'username' => $username,
                'full_name' => $fullName,
                'email' => $email,
                'password' => Hash::make('password123'),
                'contact_person' => fake()->name(),
                'contact_number' => '+63' . fake()->numerify('##########'),
                'address' => fake()->address(),
                'email_verified_at' => now(),
            ]);
        }

        $this->command->info('50 users with @ssct.edu.ph emails seeded successfully!');
    }
} 