<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $this->call(SiteNavigationMenuSeeder::class);
        $this->call(SiteFooterSeeder::class);
        $this->call(HomePageSeeder::class);
        $this->call(HomeSectionSeeder::class);
        $this->call(GoogleReviewsSnapshotSeeder::class);
        $this->call(EventsContentSeeder::class);
        $this->call(GalleryContentSeeder::class);
        $this->call(DiningPageContentSeeder::class);
        $this->call(PacianoLegacyContentSeeder::class);

        User::query()->updateOrCreate(
            ['email' => 'superadmin@paciano.local'],
            [
                'name' => 'Super Admin',
                'username' => 'superadmin',
                'phone' => null,
                'password' => 'ChangeMe123!',
                'role' => 'superadmin',
                'permissions' => ['*'],
                'active' => true,
            ],
        );
    }
}
