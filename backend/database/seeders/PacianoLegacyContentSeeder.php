<?php

namespace Database\Seeders;

use App\Models\AboutContentBlock;
use App\Models\AboutExperienceItem;
use App\Models\AboutIntro;
use App\Models\ContactDetail;
use App\Models\ContactPageContent;
use App\Models\EventsCategoryAdvantageImage;
use App\Models\EventsCategoryExperienceItem;
use App\Models\EventsCategoryPage;
use App\Models\EventsCategoryVenueItem;
use App\Models\EventsLanding;
use App\Models\EventsLandingAdvantageSlide;
use App\Models\DiningPage;
use App\Models\DiningSpaceItem;
use App\Models\GalleryItem;
use App\Models\GalleryPage;
use App\Models\HomeDiningSlide;
use App\Models\HomeLocationSetting;
use App\Models\HomeStayItem;
use App\Services\HomeMediaService;
use Illuminate\Database\Seeder;
/**
 * Imports text + images from the legacy PACIANO static site into CMS tables.
 */
class PacianoLegacyContentSeeder extends Seeder
{
    private HomeMediaService $media;

    private string $imageRoot;

    public function run(): void
    {
        $this->media = app(HomeMediaService::class);
        $this->imageRoot = $this->resolveImageRoot();

        if (! is_dir($this->imageRoot)) {
            $this->command?->warn('Legacy image root not found: '.$this->imageRoot);

            return;
        }

        $this->seedContactPage();
        $this->seedContactDetails();
        $this->seedAboutPage();
        $this->seedAboutIntro();
        $this->seedHomeExperiences();
        $this->seedHomeLocation();
        $this->seedHomeStays();
        $this->seedHomeDiningSlides();
        $this->seedGallery();
        $this->seedDiningPage();
        $this->seedEvents();

        $this->command?->info('Paciano legacy content and media imported from: '.$this->imageRoot);
    }

    private function resolveImageRoot(): string
    {
        $configured = config('paciano.legacy_images_root');
        $candidates = array_filter([
            is_string($configured) ? $configured : null,
            'C:\\laragon\\www\\PACIANO\\src\\images',
            dirname(base_path(), 2).DIRECTORY_SEPARATOR.'PACIANO'.DIRECTORY_SEPARATOR.'src'.DIRECTORY_SEPARATOR.'images',
            dirname(base_path()).DIRECTORY_SEPARATOR.'frontend'.DIRECTORY_SEPARATOR.'src'.DIRECTORY_SEPARATOR.'images',
        ]);

        foreach ($candidates as $path) {
            if (is_dir($path)) {
                return rtrim(str_replace(['/', '\\'], DIRECTORY_SEPARATOR, $path), DIRECTORY_SEPARATOR);
            }
        }

        return rtrim((string) ($configured ?? ''), DIRECTORY_SEPARATOR);
    }

    private function img(string $relativePath, string $scope, string $folder = 'misc'): ?string
    {
        $full = $this->imageRoot.DIRECTORY_SEPARATOR.str_replace('/', DIRECTORY_SEPARATOR, $relativePath);
        $stored = $this->media->importLocalImage($full, $scope, $folder);

        return $stored['file_path'] ?? null;
    }

    private function seedContactPage(): void
    {
        $banner = $this->img('contact/contact-banner.png', 'contact', 'banner');
        $imgOne = $this->img('contact/about-bigimg.png', 'contact', 'connect');
        $imgTwo = $this->img('contact/teagarden.png', 'contact', 'connect');

        $videoPath = config('paciano.legacy_contact_video');
        $videoStored = is_string($videoPath) && is_file($videoPath)
            ? $this->media->importLocalContactVideo($videoPath)
            : null;

        ContactPageContent::query()->updateOrCreate(
            ['id' => 1],
            [
                'banner_image' => $banner,
                'heading_one' => 'Let’s Begin',
                'heading_two' => 'Your Paciano Story.',
                'heading_highlight' => null,
                'connect_with_us' => 'A Conversation',
                'connect_with_us_supporting_text' => 'Before Your Stay',
                'connect_with_us_image_one' => $imgOne,
                'connect_with_us_image_two' => $imgTwo,
                'subtitle_one' => 'Whether you\'re planning a quiet retreat, a family celebration, a corporate banquet, or a curated experience — we\'re here to craft an experience around what matters to you.',
                'subtitle_two' => 'Reach out and let\'s create something meaningful together, surrounded by the forests, rivers and stories of Paciano.',
                'send_us_message_text' => 'Share a little about what you\'re looking for, and we\'ll be in touch to arrange something truly special.',
                'whatsapp_number' => '918597666577',
                'until_we_meet_text' => 'May the memories of your stay in Paciano linger long after you leave, and they stay in your heart.',
                'until_we_meet_video' => $videoStored['file_path'] ?? null,
            ],
        );
    }

    private function seedContactDetails(): void
    {
        $rows = [
            [
                'type' => 'phone',
                'label' => 'Reservation',
                'value' => '+91 85976 66577',
                'icon' => 'phone',
                'sort_order' => 10,
            ],
            [
                'type' => 'email',
                'label' => 'General Enquiries',
                'value' => 'info@paciano.in',
                'icon' => 'mail',
                'sort_order' => 20,
            ],
        ];

        foreach ($rows as $row) {
            ContactDetail::query()->updateOrCreate(
                ['label' => $row['label']],
                array_merge($row, ['is_active' => true]),
            );
        }
    }

    private function seedAboutPage(): void
    {
        $heroImage = $this->img('about/about-banner.png', 'home', 'about');

        AboutContentBlock::query()->updateOrCreate(
            ['section_key' => 'hero'],
            [
                'eyebrow' => 'THE SOUL OF PACIANO',
                'heading_line_1' => 'Where Nature Whispers,',
                'heading_line_2' => null,
                'heading_accent' => 'Luxury Lingers.',
                'body_text' => 'An intimate escape where refined comfort, natural beauty, and thoughtful hospitality come together in perfect harmony.',
                'image_path' => $heroImage,
            ],
        );
    }

    private function seedAboutIntro(): void
    {
        AboutIntro::singleton()->update([
            'photo_left_path' => $this->img('home/about_left.webp', 'home', 'about'),
            'photo_center_path' => $this->img('home/about_centre.webp', 'home', 'about'),
            'photo_right_path' => $this->img('home/about_right.webp', 'home', 'about'),
        ]);
    }

    private function seedHomeExperiences(): void
    {
        $map = [
            'Riverside Bliss' => 'home/riverside-bliss.webp',
            'Tea Garden Walks' => 'home/teaGarden.webp',
            'Culinary Delights' => 'home/culinary-delights.webp',
            'Wellness & Spa' => 'home/swimming-pool.webp',
            'Sustainable Stay' => 'home/sustaianable-stay.webp',
        ];

        foreach ($map as $title => $rel) {
            $path = $this->img($rel, 'home', 'experiences');
            if (! $path) {
                continue;
            }
            AboutExperienceItem::query()
                ->where('title', $title)
                ->update(['image_path' => $path]);
        }
    }

    private function seedHomeLocation(): void
    {
        $path = $this->img('locationVView.png', 'banner', 'location');
        if ($path) {
            HomeLocationSetting::singleton()->update([
                'landscape_image_path' => $path,
            ]);
        }
    }

    private function seedHomeStays(): void
    {
        $riverside = HomeStayItem::query()->where('slug', 'riverside')->first();
        if ($riverside) {
            $riverside->update([
                'photo_1_path' => $this->img('river-side-room.png', 'home', 'stays'),
                'photo_2_path' => $this->img('river-view.png', 'home', 'stays'),
                'photo_3_path' => $this->img('stay/client-room-1.jpeg', 'home', 'stays'),
            ]);
        }

        $family = HomeStayItem::query()->where('slug', 'family')->first();
        if ($family) {
            $family->update([
                'photo_1_path' => $this->img('family-room.png', 'home', 'stays'),
                'photo_2_path' => $this->img('room1.png', 'home', 'stays'),
                'photo_3_path' => $this->img('home-room-1.webp', 'home', 'stays'),
            ]);
        }
    }

    private function seedHomeDiningSlides(): void
    {
        $images = [
            10 => 'dining/dining-banner.png',
            20 => 'dining/dining-area.png',
            30 => 'dining/lawn.png',
            40 => 'dining/bar.png',
        ];

        foreach ($images as $sort => $rel) {
            $path = $this->img($rel, 'home', 'dining');
            if (! $path) {
                continue;
            }
            HomeDiningSlide::query()
                ->where('sort_order', $sort)
                ->update(['image_path' => $path]);
        }
    }

    private function seedDiningPage(): void
    {
        $banner = $this->img('dining/dining-banner.png', 'gallery', 'dining');
        if ($banner) {
            DiningPage::singleton()->update(['hero_banner_path' => $banner]);
        }

        $spaces = [
            'deck' => 'dining/deck.png',
            'dining-area' => 'dining/dining-area.png',
            'lawn' => 'dining/lawn.png',
            'bar' => 'dining/bar.png',
        ];

        foreach ($spaces as $slug => $rel) {
            $path = $this->img($rel, 'gallery', 'dining');
            if (! $path) {
                continue;
            }
            DiningSpaceItem::query()
                ->where('slug', $slug)
                ->update(['image_path' => $path]);
        }
    }

    private function seedGallery(): void
    {
        $hero = $this->img('gallery/gallery-banner.png', 'gallery', 'page');
        $closing = $this->img('gallery/moments-closing.png', 'gallery', 'page');

        GalleryPage::singleton()->update([
            'hero_banner_path' => $hero,
            'closing_image_path' => $closing,
            'hero_subtitle' => 'A Visual Journey of Stays, Celebrations and Experiences.',
        ]);

        $bySort = [
            10 => 'gallery/celebration.png',
            20 => 'gallery/deluxeRoom.webp',
            30 => 'gallery/dining.png',
            40 => 'gallery/garden.png',
            50 => 'gallery/outdoorDining.png',
            60 => 'gallery/experience.webp',
            70 => 'gallery/familyRoom.webp',
            80 => 'gallery/resort.png',
            90 => 'gallery/property.png',
        ];

        foreach ($bySort as $sort => $rel) {
            $path = $this->img($rel, 'gallery', 'items');
            if (! $path) {
                continue;
            }

            GalleryItem::query()
                ->where('sort_order', $sort)
                ->update(['image_path' => $path]);
        }
    }

    private function seedEvents(): void
    {
        EventsLanding::singleton()->update([
            'hero_banner_path' => $this->img('events/eventBanner.png', 'events', 'landing'),
        ]);

        $slideImages = [
            "Nature's Embrace" => 'events/eventBanner.png',
            'Inspired Gatherings' => 'events/corporate.jpg',
            'Dining Experiences' => 'events/dech-wedding.png',
            'Beautiful Celebrations' => 'events/wedding.png',
        ];

        foreach ($slideImages as $title => $rel) {
            $path = $this->img($rel, 'events', 'slides');
            if (! $path) {
                continue;
            }
            EventsLandingAdvantageSlide::query()
                ->where('title', $title)
                ->update(['image_path' => $path]);
        }

        EventsCategoryPage::query()
            ->where('slug', 'corporate')
            ->update(['hero_image_path' => $this->img('events/corporate-banner.png', 'events', 'corporate')]);

        EventsCategoryPage::query()
            ->where('slug', 'wedding')
            ->update(['hero_image_path' => $this->img('events/wedding-banner.png', 'events', 'wedding')]);

        $corpExp = [
            'Conferences & Meetings' => 'events/corporate.jpg',
            'Executive Retreats' => 'events/corporate-adv1.png',
            'Corporate Networking' => 'events/corporate.jpg',
            'Leadership Summits' => 'events/corporate-banner.png',
        ];

        foreach ($corpExp as $title => $rel) {
            $this->seedEventAdvantageImage('corporate', $title, $rel, $title === 'Conferences & Meetings');
        }

        $wedExp = [
            'Wedding Ceremonies' => 'events/wedding-adv1.png',
            'Wedding Receptions' => 'events/dech-wedding.png',
            'Family Celebrations' => 'events/wedding-adv2.png',
            'Special Moments' => 'events/wedding-banner.png',
        ];

        foreach ($wedExp as $title => $rel) {
            $this->seedEventAdvantageImage('wedding', $title, $rel, $title === 'Wedding Ceremonies');
        }

        $corpVenues = [
            'The Deck – Event Spaces' => 'events/corporate-adv1.png',
            'Conference Room' => 'events/corporate.jpg',
            'Outdoor Lawn Spaces' => 'events/corporate-banner.png',
            'Outdoor Gathering Spaces' => 'events/corporate-adv1.png',
        ];

        foreach ($corpVenues as $title => $rel) {
            $this->updateEventVenue('corporate', $title, $rel);
        }

        $wedVenues = [
            'Dech Spaces' => 'events/dech-wedding.png',
            'Elegant Indoor Spaces' => 'events/wedding-banner.png',
            'Outdoor Lawn Spaces' => 'events/wedding-adv2.png',
            'Elegant Hall Spaces' => 'events/wedding-banner.png',
        ];

        foreach ($wedVenues as $title => $rel) {
            $this->updateEventVenue('wedding', $title, $rel);
        }
    }

    private function seedEventAdvantageImage(
        string $slug,
        string $title,
        string $relativeImage,
        bool $showOnLanding = false,
    ): void {
        if (! \Illuminate\Support\Facades\Schema::hasTable('events_category_advantage_images')) {
            return;
        }

        $path = $this->img($relativeImage, 'events', $slug.'-advantage');
        if (! $path) {
            return;
        }

        $sort = (int) EventsCategoryExperienceItem::query()
            ->where('category_slug', $slug)
            ->where('title', $title)
            ->value('sort_order');

        if ($showOnLanding) {
            EventsCategoryAdvantageImage::query()
                ->where('category_slug', $slug)
                ->update(['show_on_landing' => false]);
        }

        EventsCategoryAdvantageImage::query()->updateOrCreate(
            ['category_slug' => $slug, 'title' => $title],
            [
                'image_path' => $path,
                'show_on_landing' => $showOnLanding,
                'sort_order' => $sort > 0 ? $sort : 10,
                'is_active' => true,
            ],
        );
    }

    private function updateEventVenue(string $slug, string $title, string $relativeImage): void
    {
        $path = $this->img($relativeImage, 'events', $slug.'-venue');
        if (! $path) {
            return;
        }

        EventsCategoryVenueItem::query()
            ->where('category_slug', $slug)
            ->where('title', $title)
            ->update(['image_path' => $path]);
    }
}