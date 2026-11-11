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
                'template_view' => 'templates.university1_modern',
                'description' => 'Tiszta, zöld hangsúlyos, modern elrendezés.',
            ],

            [
                'template_name' => 'Egyetemi Egyszerű',
                'template_view' => 'templates.university1_simple',
                'description' => 'Hagyományos, elegáns.',
            ],

        ]);
    }
}
