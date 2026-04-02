<?php

namespace Database\Seeders;


use Illuminate\Database\Console\Seeds\WithoutModelEvents;

use App\Models\Teacher;
use App\Models\User;
use App\Models\CV;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        /*User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);*/

        $this->call([
            UserSeeder::class,
            SectionSeeder::class,
            TemplateSeeder::class,
        ]);

        // Létrehoz egy Admin felhasználót
        User::factory()->admin()->create([
            'email' => 'admin@test.hu',
            'neptun' => 'ADMFCT',
        ]);

        // Létrehozza az oktatókat
        User::factory(10)->teacher()->has(
            Teacher::factory()->has(
                // Minden oktatóhoz hoz létre egy magyar, hosszú CV-t is
                CV::factory()->hungarianLong()
            )
        )->create();
    }
}
