<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use App\Models\Teacher;
use App\Models\User;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Teacher>
 */
class TeacherFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */

    protected $model = Teacher::class;

    public function definition(): array
    {
        return [
            // User::factory() egy új User-t hoz létre, ha nincs explicit módon megadva user_id
            'user_id' => User::factory()->teacher(),
            'position' => $this->faker->randomElement([
                'Egyetemi tanár',
                'Egyetemi adjunktus',
                'Egyetemi docens'
            ]),
            'department' => $this->faker->randomElement([
                'Informatika Tanszék',
                'Távközlési Tanszék',
                'Automatizálási Tanszék'
            ]),
        ];
    }
}
