<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SectionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $sections = [

            [
                'id' => 1,
                'section_name' => 'Személyes adatok',
                'section_name_en' => 'Personal Data',
                'type_description' => 'Az oktató nevére, aktuális beosztására vonatkozó adatok.'
            ],
            [
                'id' => 2,
                'section_name' => 'Tanulmányok',
                'section_name_en' => 'Education',
                'type_description' => 'Az oktató felsőfokú és tudományos végzettségei, diplomák.'
            ],
            [
                'id' => 3,
                'section_name' => 'Szakmai tapasztalat',
                'section_name_en' => 'Professional Experience',
                'type_description' => 'Korábbi és jelenlegi oktatói, kutatói vagy egyéb pozíciók.'
            ],
            [
                'id' => 4,
                'section_name' => 'Publikációk',
                'section_name_en' => 'Publications',
                'type_description' => 'Tudományos cikkek, könyvek listája (MTMT link).'
            ],
            [
                'id' => 5,
                'section_name' => 'Kutatási tapasztalat',
                'section_name_en' => 'Research Experience',
                'type_description' => 'Az oktató fő kutatási területeinek és projektjeinek leírása.'
            ],
            [
                'id' => 6,
                'section_name' => 'Nyelvtudás',
                'section_name_en' => 'Language Skills',
                'type_description' => 'Beszélt nyelvek és azok szintjei.'
            ],
            [
                'id' => 7,
                'section_name' => 'Oktatott tantárgyak',
                'section_name_en' => 'Taught Courses',
                'type_description' => 'Oktatott tárgyak, tartott kurzusok listája.'
            ],
            [
                'id' => 8,
                'section_name' => 'Elérhetőség',
                'section_name_en' => 'Contact Information',
                'type_description' => 'Egyetemi tartózkodási hely, telefonszám.'
            ],
            [
                'id' => 9,
                'section_name' => 'Egyéb készségek',
                'section_name_en' => 'Other Skills',
                'type_description' => 'Informatikai ismeretek, soft skillek stb.'
            ],
        ];

        DB::table('sections_type')->insert($sections);
    }
}
