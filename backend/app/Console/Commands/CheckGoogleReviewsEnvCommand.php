<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class CheckGoogleReviewsEnvCommand extends Command
{
    protected $signature = 'google-reviews:check-env
                            {--fail-on-warn : Exit with failure when warnings are present (use after deploy)}';

    protected $description = 'Validate staging/production env for Google Business Profile OAuth and redirects';

    public function handle(): int
    {
        $warnings = 0;
        $errors = 0;

        $appEnv = (string) config('app.env');
        $isLocal = $appEnv === 'local';

        $frontend = rtrim((string) config('app.frontend_url', ''), '/');
        if ($frontend === '' || $this->looksLikeLocalDevUrl($frontend)) {
            $this->error('FRONTEND_URL is missing or still a local default after config:cache.');
            $this->line('  Set FRONTEND_URL=https://paciano-dev.codeinq.com in server .env, then php artisan config:cache');
            $errors++;
        } else {
            $this->info('FRONTEND_URL (config app.frontend_url): '.$frontend);
        }

        $redirect = (string) config('services.google_business.redirect');
        if ($redirect === '') {
            $this->error('GOOGLE_REDIRECT_URI is not configured.');
            $errors++;
        } elseif (! str_contains($redirect, '/google/callback')) {
            $this->warn('GOOGLE_REDIRECT_URI should end with /google/callback');
            $warnings++;
        } elseif (str_ends_with(rtrim($redirect, '/'), '/api/google/callback')) {
            $this->warn('GOOGLE_REDIRECT_URI points at /api/google/callback — OAuth route lives on Laravel public, usually /backend/public/google/callback');
            $warnings++;
        } else {
            $this->info('GOOGLE_REDIRECT_URI: '.$redirect);
        }

        $clientId = config('services.google_business.client_id');
        $clientSecret = config('services.google_business.client_secret');
        if (! is_string($clientId) || $clientId === '' || ! is_string($clientSecret) || $clientSecret === '') {
            $this->error('GOOGLE_CLIENT_ID and/or GOOGLE_CLIENT_SECRET missing from config.');
            $errors++;
        } else {
            $this->info('Google OAuth client: configured');
        }

        $appUrl = rtrim((string) config('app.url', ''), '/');
        $mediaUrl = rtrim((string) config('app.media_url', ''), '/');
        if (str_ends_with($appUrl, '/api') && ($mediaUrl === '' || $mediaUrl === $appUrl)) {
            $this->warn('APP_URL ends with /api but MEDIA_URL is not set to Laravel public — add MEDIA_URL=https://paciano-dev.codeinq.com/backend/public');
            $warnings++;
        }

        if ($errors > 0) {
            return self::FAILURE;
        }

        if ($warnings > 0 && $this->option('fail-on-warn') && ! $isLocal) {
            return self::FAILURE;
        }

        if ($warnings > 0) {
            $this->warn("Completed with {$warnings} warning(s).");
        } else {
            $this->info('Google reviews environment looks OK.');
        }

        return self::SUCCESS;
    }

    private function looksLikeLocalDevUrl(string $url): bool
    {
        $lower = strtolower($url);

        return str_contains($lower, '127.0.0.1')
            || str_contains($lower, 'localhost')
            || str_contains($lower, 'paciano-dev-develop.test');
    }
}