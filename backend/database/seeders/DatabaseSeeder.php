<?php

namespace Database\Seeders;

use App\Models\Campaign;
use App\Models\Document;
use App\Models\Lead;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@tingishub.com'],
            [
                'name' => 'Admin Tingis',
                'password' => Hash::make('password'),
            ]
        );

        Lead::factory()->count(10)->create();
        Campaign::factory()->count(5)->create();
        Document::factory()->count(8)->create();
    }
}
