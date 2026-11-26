<?php

namespace Database\Seeders;

use App\Models\Program;
use Illuminate\Database\Seeder;

/**
 * The "Our four pillars" cards from the original homepage.
 */
class ProgramSeeder extends Seeder
{
    public function run(): void
    {
        $pillars = [
            [
                'icon' => 'forest',
                'title' => 'Conserving Sites & Habitats',
                'description' => 'Protecting forests and critical habitats, from the Sierra Madre to the mountains of Panay.',
                'items' => ['Forests for Life', 'Central Sierra Madre', 'Central Panay Mountain Range', 'Project AGOS'],
            ],
            [
                'icon' => 'species',
                'title' => 'Saving Species',
                'description' => 'Defending threatened wildlife and stopping the illegal trade that endangers it.',
                'items' => ['Species of Hope', 'Illegal Parrot Trade'],
            ],
            [
                'icon' => 'people',
                'title' => 'Empowering People',
                'description' => 'Teaching communities and young people to look after the nature around them.',
                'items' => ['WePhili Project', 'Biodiversity on the Move', 'Junior Sea Guardians'],
            ],
            [
                'icon' => 'sustainability',
                'title' => 'Encouraging Sustainability',
                'description' => 'Building membership, volunteering and advocacy that keep conservation going.',
                'items' => ['Membership & Volunteer Program', 'NbS & BDFE', 'Communications & Advocacy'],
            ],
        ];

        foreach ($pillars as $i => $pillar) {
            Program::firstOrCreate(['title' => $pillar['title']], [
                'description' => $pillar['description'],
                'icon' => $pillar['icon'],
                'items' => implode("\n", $pillar['items']),
                'display_order' => ($i + 1) * 10,
                'status' => 'published',
                'published_at' => now(),
            ]);
        }
    }
}
