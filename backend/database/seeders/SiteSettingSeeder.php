<?php

namespace Database\Seeders;

use App\Models\SiteSetting;
use Illuminate\Database\Seeder;

/**
 * Organization details that were hardcoded in Navbar.tsx and Footer.tsx.
 */
class SiteSettingSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            ['org_name', 'Organization name', 'text', 'Haribon Foundation'],
            ['footer_description', 'Footer description', 'textarea', 'Leading conservation in the Philippines since 1972.'],
            ['contact_address', 'Address', 'textarea', 'Manila Observatory Bldg, Rm 212, Ateneo de Manila University, Katipunan Avenue, Loyola Heights, Quezon City 1108'],
            ['contact_email', 'Contact email', 'email', 'hello@haribon.org.ph'],
            ['facebook_url', 'Facebook link', 'url', 'https://www.facebook.com/GoHaribon'],
            ['instagram_url', 'Instagram link', 'url', 'https://www.instagram.com/goharibon/'],
            ['linkedin_url', 'LinkedIn link', 'url', 'https://ph.linkedin.com/company/goharibon'],
            ['member_url', '"Become a member" link', 'url', 'https://haribon.org.ph/become-a-member/'],
            ['partner_url', '"Partner with us" link', 'url', 'https://haribon.org.ph/partner-with-us/'],
            ['official_url', 'Official website link', 'url', 'https://haribon.org.ph/'],
            ['footer_note', 'Footer note', 'textarea', '© 2026 Student project inspired by the Haribon Foundation. Donations on this site run in Stripe test mode and no real money is collected.'],
            ['footer_credits', 'Footer credits', 'text', 'Icons from Lucide and Font Awesome Free, via react-icons.'],
        ];

        foreach ($settings as $i => [$key, $label, $type, $value]) {
            SiteSetting::firstOrCreate(['setting_key' => $key], [
                'label' => $label,
                'type' => $type,
                'setting_value' => $value,
                'display_order' => ($i + 1) * 10,
            ]);
        }
    }
}
