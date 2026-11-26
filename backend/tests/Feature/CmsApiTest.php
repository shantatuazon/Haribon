<?php

namespace Tests\Feature;

use App\Models\Announcement;
use App\Models\Media;
use App\Models\Page;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CmsApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public'); // seeders copy starter images; keep them out of the real storage folder
        $this->seed(DatabaseSeeder::class);
    }

    private function admin(): User
    {
        return User::factory()->admin()->create();
    }

    public function test_public_endpoints_return_seeded_content(): void
    {
        $this->getJson('/api/pages/home')
            ->assertOk()
            ->assertJsonPath('data.slug', 'home')
            ->assertJsonFragment(['heading' => 'Leading conservation in the Philippines for over 50 years']);

        $this->getJson('/api/programs')->assertOk()->assertJsonCount(4, 'data');
        $this->getJson('/api/settings')->assertOk()->assertJsonPath('data.org_name', 'Haribon Foundation');
        $this->getJson('/api/announcements')->assertOk()->assertJsonFragment(['title' => 'World Elephant Day']);
        $this->getJson('/api/pages/our-story')->assertOk()->assertJsonFragment(['heading' => 'Our Journey']);
        $this->getJson('/api/pages/about')->assertOk()->assertJsonFragment(['heading' => 'Why I chose Haribon']);
        $this->assertSame(2, Media::count());
        Storage::disk('public')->assertExists('media/tree-planting.jpg');
    }

    public function test_guests_cannot_use_admin_endpoints(): void
    {
        $this->getJson('/api/admin/pages')->assertUnauthorized();
        $this->postJson('/api/admin/announcements', ['title' => 'x', 'content' => 'y', 'status' => 'published'])
            ->assertUnauthorized();
        $this->putJson('/api/admin/settings', ['settings' => ['org_name' => 'Hacked']])->assertUnauthorized();
        $this->assertDatabaseMissing('announcements', ['title' => 'x']);
    }

    public function test_non_admin_users_are_forbidden(): void
    {
        $user = User::factory()->create(); // is_admin = false

        $this->actingAs($user)->getJson('/api/admin/pages')->assertForbidden();
    }

    public function test_login_rejects_bad_passwords_and_non_admins(): void
    {
        User::factory()->admin()->create(['email' => 'admin@example.com', 'password' => 'correct-password']);
        User::factory()->create(['email' => 'user@example.com', 'password' => 'correct-password']);

        // Simulate the React SPA so Sanctum starts a session (stateful request).
        $this->withHeaders(['Origin' => 'http://localhost:5173', 'Referer' => 'http://localhost:5173/admin']);
        $this->withoutMiddleware(\Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class);

        $this->postJson('/api/login', ['email' => 'admin@example.com', 'password' => 'wrong'])
            ->assertUnprocessable()->assertJsonValidationErrors('email');

        $this->postJson('/api/login', ['email' => 'user@example.com', 'password' => 'correct-password'])
            ->assertForbidden();

        $this->postJson('/api/login', ['email' => 'admin@example.com', 'password' => 'correct-password'])
            ->assertOk()->assertJsonPath('data.is_admin', true);
    }

    public function test_admin_can_edit_homepage_heading(): void
    {
        $hero = Page::where('slug', 'home')->first()->sections()->where('section_key', 'hero')->first();

        $this->actingAs($this->admin())
            ->putJson("/api/admin/sections/{$hero->id}", ['heading' => 'New heading from the CMS'])
            ->assertOk()
            ->assertJsonPath('data.heading', 'New heading from the CMS');

        $this->assertDatabaseHas('page_sections', ['id' => $hero->id, 'heading' => 'New heading from the CMS']);
        $this->getJson('/api/pages/home')->assertJsonFragment(['heading' => 'New heading from the CMS']);
    }

    public function test_draft_content_is_hidden_from_the_public(): void
    {
        $admin = $this->admin();
        $hero = Page::where('slug', 'home')->first()->sections()->where('section_key', 'hero')->first();

        $this->actingAs($admin)->putJson("/api/admin/sections/{$hero->id}", ['status' => 'draft'])->assertOk();
        $this->getJson('/api/pages/home')->assertJsonMissing(['section_key' => 'hero']);

        $about = Page::where('slug', 'about')->first();
        $this->actingAs($admin)->putJson("/api/admin/pages/{$about->id}", ['status' => 'draft'])->assertOk();
        $this->getJson('/api/pages/about')->assertNotFound();
    }

    public function test_announcement_crud_and_publishing(): void
    {
        $admin = $this->admin();

        $id = $this->actingAs($admin)->postJson('/api/admin/announcements', [
            'title' => 'Tree planting this Saturday',
            'content' => 'Join us.',
            'status' => 'published',
        ])->assertCreated()->json('data.id');

        $this->getJson('/api/announcements')->assertJsonFragment(['title' => 'Tree planting this Saturday']);

        $this->actingAs($admin)->putJson("/api/admin/announcements/{$id}", ['title' => 'Tree planting moved to Sunday'])
            ->assertOk();
        $this->getJson("/api/announcements/{$id}")->assertJsonPath('data.title', 'Tree planting moved to Sunday');

        $this->actingAs($admin)->putJson("/api/admin/announcements/{$id}", ['status' => 'draft'])->assertOk();
        $this->getJson("/api/announcements/{$id}")->assertNotFound();

        $this->actingAs($admin)->deleteJson("/api/admin/announcements/{$id}")->assertOk();
        $this->assertDatabaseMissing('announcements', ['id' => $id]);
    }

    public function test_validation_errors_are_returned(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->postJson('/api/admin/announcements', ['status' => 'live'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['title', 'content', 'status']);

        $hero = Page::where('slug', 'home')->first()->sections()->where('section_key', 'hero')->first();
        $this->actingAs($admin)->putJson("/api/admin/sections/{$hero->id}", ['cta_link' => 'javascript:alert(1)'])
            ->assertUnprocessable()->assertJsonValidationErrors('cta_link');

        $this->actingAs($admin)->putJson("/api/admin/sections/{$hero->id}", ['icon' => 'not-an-icon'])
            ->assertUnprocessable()->assertJsonValidationErrors('icon');
    }

    public function test_html_is_stripped_from_text(): void
    {
        $this->actingAs($this->admin())->postJson('/api/admin/announcements', [
            'title' => '<script>alert(1)</script>Hello',
            'content' => '<b>Bold</b> text',
            'status' => 'draft',
        ])->assertCreated();

        $this->assertDatabaseHas('announcements', ['title' => 'alert(1)Hello', 'content' => 'Bold text']);
    }

    public function test_core_pages_cannot_be_deleted(): void
    {
        $home = Page::where('slug', 'home')->first();

        $this->actingAs($this->admin())->deleteJson("/api/admin/pages/{$home->id}")->assertUnprocessable();
        $this->assertDatabaseHas('pages', ['slug' => 'home']);
    }

    public function test_image_upload_and_assignment(): void
    {
        $admin = $this->admin();

        $media = $this->actingAs($admin)->post('/api/admin/media', [
            'file' => UploadedFile::fake()->image('eagle.jpg', 800, 600),
        ], ['Accept' => 'application/json'])->assertCreated()->json('data');

        Storage::disk('public')->assertExists(Media::find($media['id'])->path);

        $hero = Page::where('slug', 'home')->first()->sections()->where('section_key', 'hero')->first();
        $this->actingAs($admin)->putJson("/api/admin/sections/{$hero->id}", ['media_id' => $media['id']])->assertOk();

        $this->getJson('/api/pages/home')->assertJsonFragment(['image_url' => $media['url']]);

        // Deleting the image clears it from the section.
        $this->actingAs($admin)->deleteJson("/api/admin/media/{$media['id']}")->assertOk();
        $this->assertDatabaseHas('page_sections', ['id' => $hero->id, 'media_id' => null]);
    }

    public function test_non_image_uploads_are_rejected(): void
    {
        $before = Media::count();

        $this->actingAs($this->admin())->post('/api/admin/media', [
            'file' => UploadedFile::fake()->create('malware.php', 10, 'application/x-php'),
        ], ['Accept' => 'application/json'])->assertUnprocessable()->assertJsonValidationErrors('file');

        $this->actingAs($this->admin())->post('/api/admin/media', [
            'file' => UploadedFile::fake()->create('huge.jpg', 9000, 'image/jpeg'),
        ], ['Accept' => 'application/json'])->assertUnprocessable()->assertJsonValidationErrors('file');

        $this->assertSame($before, Media::count());
    }

    public function test_settings_update_ignores_unknown_keys(): void
    {
        $this->actingAs($this->admin())->putJson('/api/admin/settings', ['settings' => [
            'contact_email' => 'info@example.org',
            'stripe_secret_key' => 'sk_live_should_not_be_saved',
        ]])->assertOk();

        $this->getJson('/api/settings')
            ->assertJsonPath('data.contact_email', 'info@example.org')
            ->assertJsonMissing(['stripe_secret_key' => 'sk_live_should_not_be_saved']);
        $this->assertDatabaseMissing('site_settings', ['setting_key' => 'stripe_secret_key']);
    }

    public function test_seeders_do_not_overwrite_edits(): void
    {
        Announcement::query()->delete();
        $hero = Page::where('slug', 'home')->first()->sections()->where('section_key', 'hero')->first();
        $hero->update(['heading' => 'Edited']);

        $this->seed(DatabaseSeeder::class);

        $this->assertSame('Edited', $hero->fresh()->heading);
    }
}
