<?php

use App\Http\Controllers\Api\AdminUserController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\HomeAdminController;
use App\Http\Controllers\Api\HomePublicController;
use App\Http\Controllers\Api\HomeSectionsAdminController;
use App\Http\Controllers\Api\GoogleReviewAdminController;
use App\Http\Controllers\Api\GoogleProfilePhotoController;
use App\Http\Controllers\Api\AboutPagePublicController;
use App\Http\Controllers\Api\EventsPublicController;
use App\Http\Controllers\Api\EventsAdminController;
use App\Http\Controllers\Api\GalleryPublicController;
use App\Http\Controllers\Api\GalleryAdminController;
use App\Http\Controllers\Api\DiningPublicController;
use App\Http\Controllers\Api\DiningAdminController;
use App\Http\Controllers\Api\GoogleReviewPublicController;
use App\Http\Controllers\Api\HomeSectionsPublicController;
use App\Http\Controllers\Api\SiteFooterController;
use App\Http\Controllers\Api\SiteNavigationMenuController;
use App\Http\Controllers\Admin\ContactPageController;
use App\Http\Controllers\Admin\ContactDetailController;
use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;
use App\Http\Controllers\Api\EnquiryController;
use App\Http\Controllers\Admin\WhatsAppSettingsController;
use App\Http\Controllers\Api\Admin\TermsAndConditionController;
use App\Http\Controllers\Admin\StayPageDayController;
use App\Http\Controllers\Admin\StayPageEscapeController;
use App\Http\Controllers\Admin\PrivacyPolicyController;
use App\Http\Controllers\Api\BundledMediaController;


Route::get('media/contact-video/{filename}', [BundledMediaController::class, 'contactVideo'])
    ->where('filename', '[^/]+');
Route::get('media/hero-videos/{filename}', [BundledMediaController::class, 'heroVideo'])
    ->where('filename', '[^/]+');

Route::get('navigation-menus', [SiteNavigationMenuController::class, 'publicIndex']);
Route::get('site-footer', [SiteFooterController::class, 'publicIndex']);

// Public API routes
Route::get('contact-page', [ContactPageController::class, 'show']);
Route::post('enquiries', [EnquiryController::class, 'store']);
Route::get('contact-details', [ContactDetailController::class, 'indexPublic']);
Route::get('terms-and-conditions', [TermsAndConditionController::class, 'index']);
Route::get('stay-page/day', [StayPageDayController::class,'index']);
Route::get('stay-page/escape', [StayPageEscapeController::class, 'index']);
Route::get('privacy-policy', [PrivacyPolicyController::class, 'index']);


// Temporary testing route
Route::get('about/google-reviews', [GoogleReviewPublicController::class, 'aboutReviews']);
Route::get('about/page', [AboutPagePublicController::class, 'show']);
Route::get('google-profile-photo', [GoogleProfilePhotoController::class, 'show']);
Route::get('events/content', [EventsPublicController::class, 'content']);
Route::get('gallery/content', [GalleryPublicController::class, 'content']);
Route::get('dining/content', [DiningPublicController::class, 'content']);

Route::prefix('home')->group(function (): void {
    Route::get('banner-slides', [HomePublicController::class, 'bannerSlides']);
    Route::get('location', [HomePublicController::class, 'location']);
    Route::get('postcards-section', [HomePublicController::class, 'postcardsSection']);
    Route::get('review-videos', [HomePublicController::class, 'reviewVideos']);

    Route::get('sections/about', [HomeSectionsPublicController::class, 'about']);
    Route::get('sections/experiences', [HomeSectionsPublicController::class, 'experiences']);
    Route::get('sections/stays', [HomeSectionsPublicController::class, 'stays']);
    Route::get('sections/dining', [HomeSectionsPublicController::class, 'dining']);
});

Route::prefix('auth')->group(function (): void {
    Route::post('login', [AuthController::class, 'login']);
    Route::post('forgot-password/otp/send', [AuthController::class, 'sendForgotPasswordOtp']);
    Route::post('forgot-password/otp/verify', [AuthController::class, 'verifyForgotPasswordOtp']);

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me']);
        Route::post('change-password/otp/send', [AuthController::class, 'sendChangePasswordOtp']);
        Route::post('change-password/otp/verify', [AuthController::class, 'verifyChangePasswordOtp']);
    });
});

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('dashboard', [DashboardController::class, 'index']);

    Route::prefix('admin')->group(function (): void {
        Route::get('users', [AdminUserController::class, 'index']);
        Route::post('users', [AdminUserController::class, 'store']);
        Route::put('users/{id}', [AdminUserController::class, 'update']);
        Route::delete('users/{id}', [AdminUserController::class, 'destroy']);

        Route::get('navigation-menus', [SiteNavigationMenuController::class, 'index']);
        Route::post('navigation-menus', [SiteNavigationMenuController::class, 'store']);
        Route::put('navigation-menus/{id}', [SiteNavigationMenuController::class, 'update']);
        Route::delete('navigation-menus/{id}', [SiteNavigationMenuController::class, 'destroy']);

        Route::get('site-footer', [SiteFooterController::class, 'adminIndex']);
        Route::put('site-footer/settings', [SiteFooterController::class, 'updateSettings']);
        Route::post('site-footer/social', [SiteFooterController::class, 'storeSocial']);
        Route::put('site-footer/social/{id}', [SiteFooterController::class, 'updateSocial']);
        Route::delete('site-footer/social/{id}', [SiteFooterController::class, 'destroySocial']);
        Route::post('site-footer/location-info', [SiteFooterController::class, 'storeLocationInfo']);
        Route::put('site-footer/location-info/{id}', [SiteFooterController::class, 'updateLocationInfo']);
        Route::delete('site-footer/location-info/{id}', [SiteFooterController::class, 'destroyLocationInfo']);

        Route::get('home/banner-slides', [HomeAdminController::class, 'bannerIndex']);
        Route::post('home/banner-slides', [HomeAdminController::class, 'bannerStore']);
        Route::put('home/banner-slides/{id}', [HomeAdminController::class, 'bannerUpdate']);
        Route::delete('home/banner-slides/{id}', [HomeAdminController::class, 'bannerDestroy']);

        Route::get('home/location', [HomeAdminController::class, 'locationShow']);
        Route::post('home/location', [HomeAdminController::class, 'locationUpdate']);

        Route::get('home/postcards-section', [HomeAdminController::class, 'postcardsShow']);
        Route::put('home/postcards-section', [HomeAdminController::class, 'postcardsUpdate']);

        Route::get('home/review-videos', [HomeAdminController::class, 'reviewIndex']);
        Route::post('home/review-videos', [HomeAdminController::class, 'reviewStore']);
        Route::post('home/review-videos/{id}', [HomeAdminController::class, 'reviewUpdate']);
        Route::delete('home/review-videos/{id}', [HomeAdminController::class, 'reviewDestroy']);

        Route::get('google-reviews', [GoogleReviewAdminController::class, 'index']);
        Route::post('google-reviews/sync', [GoogleReviewAdminController::class, 'sync']);
        Route::post('google-reviews/oauth/start', [GoogleReviewAdminController::class, 'oauthStart']);
        Route::patch('google-reviews/{id}', [GoogleReviewAdminController::class, 'update']);

        Route::get('home/sections/about', [HomeSectionsAdminController::class, 'aboutShow']);
        Route::post('home/sections/about', [HomeSectionsAdminController::class, 'aboutUpdate']);

        Route::get('about/page', [HomeSectionsAdminController::class, 'aboutPageAdmin']);
        Route::post('about/blocks/{sectionKey}', [HomeSectionsAdminController::class, 'aboutBlockUpdate']);
        Route::post('about/values/{id}', [HomeSectionsAdminController::class, 'aboutValueUpdate']);

        Route::get('home/sections/experiences', [HomeSectionsAdminController::class, 'experiencesShow']);
        Route::post('home/sections/experiences/intro', [HomeSectionsAdminController::class, 'experiencesSectionUpdate']);
        Route::post('home/sections/experiences/items/{id}', [HomeSectionsAdminController::class, 'experienceItemUpdate']);

        Route::get('home/sections/stays', [HomeSectionsAdminController::class, 'staysShow']);
        Route::post('home/sections/stays/intro', [HomeSectionsAdminController::class, 'staysSectionUpdate']);
        Route::post('home/sections/stays/items/{id}', [HomeSectionsAdminController::class, 'stayItemUpdate']);
       
        Route::get('stay-page/day', [StayPageDayController::class, 'index']);
        Route::post('stay-page/day', [StayPageDayController::class,'store']);
        Route::get('stay-page/escape', [StayPageEscapeController::class, 'index']);
        Route::post('stay-page/escape', [StayPageEscapeController::class, 'store']);

        Route::get('home/sections/dining', [HomeSectionsAdminController::class, 'diningShow']);
        Route::post('home/sections/dining/intro', [HomeSectionsAdminController::class, 'diningSectionUpdate']);
        Route::post('home/sections/dining/slides/{id}', [HomeSectionsAdminController::class, 'diningSlideUpdate']);

        Route::get('events', [EventsAdminController::class, 'show']);
        Route::post('events/landing', [EventsAdminController::class, 'updateLanding']);
        Route::post('events/landing/previews/{slug}', [EventsAdminController::class, 'updateTypePreview']);
        Route::post('events/landing/advantage-slides', [EventsAdminController::class, 'storeAdvantageSlide']);
        Route::post('events/landing/advantage-slides/{id}', [EventsAdminController::class, 'updateAdvantageSlide']);
        Route::delete('events/landing/advantage-slides/{id}', [EventsAdminController::class, 'destroyAdvantageSlide']);
        Route::post('events/categories/{slug}/page', [EventsAdminController::class, 'updateCategoryPage']);
        Route::post('events/categories/{slug}/experience-items', [EventsAdminController::class, 'storeExperienceItem']);
        Route::post('events/categories/{slug}/experience-items/{id}', [EventsAdminController::class, 'updateExperienceItem']);
        Route::delete('events/categories/{slug}/experience-items/{id}', [EventsAdminController::class, 'destroyExperienceItem']);
        Route::post('events/categories/{slug}/advantage-images', [EventsAdminController::class, 'storeAdvantageImage']);
        Route::post('events/categories/{slug}/advantage-images/{id}', [EventsAdminController::class, 'updateAdvantageImage']);
        Route::delete('events/categories/{slug}/advantage-images/{id}', [EventsAdminController::class, 'destroyAdvantageImage']);
        Route::post('events/categories/{slug}/venue-items', [EventsAdminController::class, 'storeVenueItem']);
        Route::post('events/categories/{slug}/venue-items/{id}', [EventsAdminController::class, 'updateVenueItem']);
        Route::delete('events/categories/{slug}/venue-items/{id}', [EventsAdminController::class, 'destroyVenueItem']);

        Route::get('contact-page', [ContactPageController::class, 'show']);
        Route::get('gallery', [GalleryAdminController::class, 'show']);
        Route::post('gallery/page', [GalleryAdminController::class, 'updatePage']);
        Route::post('gallery/categories', [GalleryAdminController::class, 'storeCategory']);
        Route::post('gallery/categories/{id}', [GalleryAdminController::class, 'updateCategory']);
        Route::delete('gallery/categories/{id}', [GalleryAdminController::class, 'destroyCategory']);
        Route::post('gallery/items', [GalleryAdminController::class, 'storeItems']);
        Route::post('gallery/items/{id}', [GalleryAdminController::class, 'updateItem']);
        Route::delete('gallery/items/{id}', [GalleryAdminController::class, 'destroyItem']);

        Route::get('dining/page', [DiningAdminController::class, 'show']);
        Route::post('dining/page/hero', [DiningAdminController::class, 'updateHero']);
        Route::post('dining/page/flavours', [DiningAdminController::class, 'updateFlavours']);
        Route::post('dining/highlights/{id}', [DiningAdminController::class, 'updateHighlight']);
        Route::post('dining/spaces/{id}', [DiningAdminController::class, 'updateSpace']);

        Route::put('contact-page', [ContactPageController::class, 'update']);
        // Contact Details
        Route::apiResource('contact-details', ContactDetailController::class);

        // WhatsApp Settings
        Route::get('whatsapp-settings', [WhatsAppSettingsController::class, 'index']);
        Route::get('whatsapp-settings/enquiries', [WhatsAppSettingsController::class, 'enquiries']);
        Route::get('whatsapp-settings/{whatsAppSetting}', [WhatsAppSettingsController::class, 'show']);
        Route::post('whatsapp-settings', [WhatsAppSettingsController::class, 'store']);
        Route::put('whatsapp-settings/{whatsAppSetting}', [WhatsAppSettingsController::class, 'update']);
        Route::post('whatsapp-settings/{whatsAppSetting}/activate', [WhatsAppSettingsController::class, 'activate']);

        // terms and conditions
        Route::post('/terms-and-conditions',[TermsAndConditionController::class, 'store']);
        Route::put('/terms-and-conditions/sections/{id}', [TermsAndConditionController::class, 'updateSection']);
        Route::delete('/terms-and-conditions/sections/{id}', [TermsAndConditionController::class, 'destroySection']);

        // privacy policy
        Route::get('/privacy-policy', [PrivacyPolicyController::class, 'index']);
        Route::post('/privacy-policy', [PrivacyPolicyController::class, 'storePrivacyPolicy']);
        Route::put('/privacy-policy/sections/{id}', [PrivacyPolicyController::class, 'updatePrivacyPolicySection']);
        Route::delete('/privacy-policy/sections/{id}', [PrivacyPolicyController::class, 'destroyPrivacyPolicySection']);

    });
});
