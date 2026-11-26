<?php

namespace Database\Seeders;

use App\Models\Media;
use App\Models\Page;
use Illuminate\Database\Seeder;

/**
 * Moves the text that used to be hardcoded in the React pages
 * (src/pages/Home.tsx, About.tsx, Donate.tsx) into the database.
 *
 * firstOrCreate is used so running the seeder again never overwrites
 * content an administrator has already edited.
 */
class PageSeeder extends Seeder
{
    public function run(): void
    {
        foreach ($this->pages() as $slug => [$title, $sections]) {
            $page = Page::firstOrCreate(['slug' => $slug], ['title' => $title, 'status' => 'published']);

            foreach ($sections as $order => $section) {
                // 'image' names a starter picture created by MediaSeeder.
                if (isset($section['image'])) {
                    $section['media_id'] = Media::where('filename', $section['image'])->value('id');
                    unset($section['image']);
                }

                $page->sections()->firstOrCreate(
                    ['section_key' => $section['section_key']],
                    $section + ['display_order' => ($order + 1) * 10, 'status' => 'published']
                );
            }
        }
    }

    private function pages(): array
    {
        return [
            'home' => ['Home', [
                [
                    'section_key' => 'hero',
                    'eyebrow' => 'Since 1972',
                    'heading' => 'Leading conservation in the Philippines for over 50 years',
                    'body' => 'Inspired by the Philippine Eagle, the Haring Ibon, Haribon works with members and communities to protect our shared ecosystems.',
                    'cta_text' => 'Donate now',
                    'cta_link' => '/donate',
                    'secondary_cta_text' => 'Our work',
                    'secondary_cta_link' => '#pillars',
                    'image' => 'philippine-eagle.jpg',
                ],
                ['section_key' => 'actions-intro', 'heading' => 'Ways to take part'],
                [
                    'section_key' => 'action-donate', 'icon' => 'donate', 'heading' => 'Donate',
                    'body' => 'Support conservation work across the country.', 'cta_link' => '/donate',
                ],
                [
                    'section_key' => 'action-member', 'icon' => 'member', 'heading' => 'Be a member',
                    'body' => 'Join a community of nature defenders.', 'cta_link' => 'https://haribon.org.ph/become-a-member/',
                ],
                [
                    'section_key' => 'action-partner', 'icon' => 'partner', 'heading' => 'Partner with us',
                    'body' => 'Work with Haribon on programs that matter.', 'cta_link' => 'https://haribon.org.ph/partner-with-us/',
                ],
                [
                    'section_key' => 'action-volunteer', 'icon' => 'volunteer', 'heading' => 'Volunteer',
                    'body' => 'Plant trees, watch birds and join cleanups.', 'cta_link' => 'https://haribon.org.ph/events-calendar/',
                ],
                ['section_key' => 'stat-founded', 'heading' => '1972', 'body' => 'Year founded'],
                ['section_key' => 'stat-years', 'heading' => '50+', 'body' => 'Years of conservation'],
                ['section_key' => 'stat-pillars', 'heading' => '4', 'body' => 'Pillars of our work'],
                [
                    'section_key' => 'pillars-intro',
                    'heading' => 'Our four pillars',
                    'body' => 'Haribon organizes its work around four goals, each with its own programs.',
                ],
                ['section_key' => 'announcements-intro', 'heading' => 'Latest announcements'],
                [
                    'section_key' => 'cta',
                    'heading' => 'Every contribution helps protect the Philippines’ forests and wildlife',
                    'cta_text' => 'Donate any amount',
                    'cta_link' => '/donate',
                ],
            ]],

            'about' => ['About Me', [
                [
                    'section_key' => 'intro',
                    'eyebrow' => 'About me',
                    'heading' => 'About Me',
                    'body' => "Hi, I'm Shanta Tuazon, a student developer who enjoys learning and exploring new things.",
                ],
                [
                    'section_key' => 'name',
                    'heading' => 'What the name means',
                    'body' => '“Haribon” comes from Haring Ibon, the local name of the Philippine Eagle, which means “king of birds.” The eagle is the national bird of the Philippines and is critically endangered, so it is a fitting symbol for an organization that protects the forests and wildlife it depends on.',
                ],
                [
                    'section_key' => 'pioneer',
                    'heading' => 'The pioneer of Philippine conservation',
                    'body' => 'Haribon is the Philippines’ oldest and pioneer environmental conservation organization. Founded in 1972, it has spent more than 50 years protecting forests, species and the communities that live alongside them.',
                ],
                [
                    'section_key' => 'reasons-intro',
                    'heading' => 'Why I chose Haribon',
                    'body' => 'These are the four reasons I chose the Haribon Foundation for this project.',
                ],
                [
                    'section_key' => 'reason-conservation', 'icon' => 'forest',
                    'heading' => 'Environmental conservation',
                    'body' => 'Protecting forests, wildlife, and natural habitats.',
                ],
                [
                    'section_key' => 'reason-biodiversity', 'icon' => 'species',
                    'heading' => 'Biodiversity protection',
                    'body' => 'Helping preserve unique Philippine species, including the Philippine Eagle.',
                ],
                [
                    'section_key' => 'reason-community', 'icon' => 'people',
                    'heading' => 'Community involvement',
                    'body' => 'Encouraging people to participate in protecting nature.',
                ],
                [
                    'section_key' => 'reason-sustainability', 'icon' => 'sustainability',
                    'heading' => 'Sustainability',
                    'body' => 'Promoting responsible use of natural resources.',
                ],
            ]],

            'donate' => ['Donate', [
                [
                    'section_key' => 'intro',
                    'eyebrow' => 'Support Haribon',
                    'heading' => 'Help protect the Philippines’ forests and wildlife',
                    'body' => 'Since 1972, Haribon has championed biodiversity conservation, inspired by the Philippine Eagle. Choose an amount to support that mission.',
                ],
                ['section_key' => 'point-forest', 'icon' => 'forest', 'body' => 'Protecting forests and critical habitats'],
                ['section_key' => 'point-species', 'icon' => 'species', 'body' => 'Saving threatened species'],
                ['section_key' => 'point-people', 'icon' => 'people', 'body' => 'Empowering communities to care for nature'],
                [
                    'section_key' => 'form',
                    'heading' => 'Make a donation',
                    'body' => 'Demo mode: pay with test card 4242 4242 4242 4242, any future date, any CVC. No real money is charged.',
                ],
            ]],

            'our-story' => ['Our Story', [
                [
                    'section_key' => 'journey',
                    'eyebrow' => 'A summary of our journey',
                    'heading' => 'Our Journey',
                    'icon' => 'forest',
                    'image' => 'tree-planting.jpg',
                    'body' => "Founded in 1972 as a birdwatching society inspired by the Philippine Eagle, the Haribon Foundation has grown into one of the Philippines' pioneering environmental organizations. In 1983, it expanded its mission to focus on the conservation of the country's natural resources, biodiversity, and threatened species.\n\nOver the years, Haribon has championed environmental protection through wildlife conservation, forest restoration, biodiversity research, and community-based initiatives. It has also worked with local communities, government agencies, and other organizations to promote sustainable practices and protect important ecosystems.\n\nToday, after more than five decades, Haribon continues its mission through four key pillars: conserving habitats, saving species, empowering people, and encouraging sustainability. Its journey reflects a lasting commitment to protecting Philippine biodiversity and inspiring people to become stewards of nature.",
                ],
            ]],
        ];
    }
}
