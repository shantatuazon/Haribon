<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pages', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('slug', 100)->unique();
            $table->string('status', 20)->default('published');
            $table->timestamps();
        });

        // Each page is made of ordered content sections (hero, cards, stats...).
        Schema::create('page_sections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('page_id')->constrained()->cascadeOnDelete();
            $table->string('section_key', 60);
            $table->string('eyebrow', 120)->nullable();
            $table->string('heading')->nullable();
            $table->text('body')->nullable();
            $table->string('icon', 30)->nullable();
            $table->foreignId('media_id')->nullable()->constrained('media')->nullOnDelete();
            $table->string('cta_text', 80)->nullable();
            $table->string('cta_link')->nullable();
            $table->string('secondary_cta_text', 80)->nullable();
            $table->string('secondary_cta_link')->nullable();
            $table->unsignedInteger('display_order')->default(0);
            $table->string('status', 20)->default('published');
            $table->timestamps();

            $table->unique(['page_id', 'section_key']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('page_sections');
        Schema::dropIfExists('pages');
    }
};
