<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TemplateSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('templates')->insert([
            [
                'template_name' => 'Egyetemi Modern',
                'template_view' => 'templates.university1',
                'description' => 'Tiszta, zöld hangsúlyos, modern elrendezés.',
            ],

            [
                'template_name' => 'Egyetemi Klasszikus',
                'template_view' => 'templates.university2',
                'description' => 'Hagyományos, elegáns.',
            ],

        ]);
    }
}
