<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use App\Models\CV;
use App\Models\Teacher;
use App\Models\Template;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\CV>
 */
class CVFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */

    protected $model = CV::class;

    public function definition(): array
    {
        return [
            // Hozzárendelés Teacher-hez
            'teacher_id' => Teacher::factory(),
            // Hozzárendelés Template-hez
            //'template_id' => Template::factory(),

            'language' => $this->faker->randomElement(['hu', 'en']),
            'long_form' => $this->faker->boolean(),
        ];
    }

    //Magyar, hosszú cv
    public function hungarianLong(): static
    {
        return $this->state(fn (array $attributes) => [
            'language' => 'hu',
            'long_form' => true,
        ]);
    }
}
