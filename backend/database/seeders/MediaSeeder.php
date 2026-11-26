<?php

namespace Database\Seeders;

use App\Models\Media;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

/**
 * Copies the starter images (database/seeders/assets) into storage/app/public/media
 * and registers them in the media library, so they can be chosen in the CMS.
 */
class MediaSeeder extends Seeder
{
    public function run(): void
    {
        $images = [
            'philippine-eagle.jpg' => 'Philippine Eagle perched on a branch in the forest',
            'tree-planting.jpg' => 'Volunteers at a tree planting activity',
        ];

        foreach ($images as $filename => $alt) {
            $path = 'media/'.$filename;

            if (! Storage::disk('public')->exists($path)) {
                Storage::disk('public')->put($path, file_get_contents(__DIR__.'/assets/'.$filename));
            }

            Media::firstOrCreate(['path' => $path], [
                'filename' => $filename,
                'mime_type' => 'image/jpeg',
                'size' => Storage::disk('public')->size($path),
                'alt_text' => $alt,
            ]);
        }
    }
}
