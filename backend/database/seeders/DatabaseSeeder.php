<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the website content that already existed in the React code.
     *
     * No administrator is seeded on purpose, so no password is ever committed
     * to GitHub. Create one with:  php artisan cms:create-admin
     */
    public function run(): void
    {
        $this->call([
            SiteSettingSeeder::class,
            MediaSeeder::class,      // starter images (before pages, which use them)
            PageSeeder::class,
            ProgramSeeder::class,
            AnnouncementSeeder::class,
        ]);
    }
}
