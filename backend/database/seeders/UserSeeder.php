<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Teacher;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Teszt admin létrehozása
        $admin = User::create([
            'name' => 'Winch Eszter',
            'email' => 'admin@uni.hu',
            'neptun' => 'ABC123',
            'password' => Hash::make('jelszó123'), // Jelszót hashelve tárolja
            'role' => 'admin',
        ]);

        // Teszt oktató létrehozása az emailhez
        $teacherUser = User::create([
            'name' => 'Teszt Elek',
            'email' => 'lexike2116@gmail.com',
            'neptun' => 'DEF456',
            'password' => Hash::make('password'), // Jelszó hashelve tárolva
            'role' => 'teacher',
        ]);

        // Hozzárendelés a teachers táblához
        Teacher::create([
            'user_id' => $teacherUser->id,
            'position' => 'Egyetemi Docens',
            'department' => 'Informatikai Tanszék',
        ]);


    }
}
