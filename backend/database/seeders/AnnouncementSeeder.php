<?php

namespace Database\Seeders;

use App\Models\Announcement;
use Illuminate\Database\Seeder;

/**
 * Starter announcement (from the earlier version of the project).
 */
class AnnouncementSeeder extends Seeder
{
    public function run(): void
    {
        Announcement::firstOrCreate(['title' => 'World Elephant Day'], [
            'content' => 'Aug 12th 12:00 PM - Nov 16th 12:00 AM',
            'status' => 'published',
            'published_at' => now(),
        ]);
    }
}
