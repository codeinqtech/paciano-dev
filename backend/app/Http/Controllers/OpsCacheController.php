<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\File;

class OpsCacheController extends Controller
{
    /**
     * Browser/ops URL to clear Laravel caches when SSH is unavailable.
     * Set OPS_CACHE_CLEAR_TOKEN in .env (long random string). Never commit the token.
     *
     * Example:
     * GET {APP_URL}/ops/clear-cache?token=YOUR_SECRET
     * GET .../ops/clear-cache?token=YOUR_SECRET&rebuild=1  (config:cache after clear)
     */
    public function clearCache(Request $request)
    {
        $expected = (string) config('paciano.ops_cache_clear_token', '');
        if ($expected === '') {
            return response()->json([
                'success' => false,
                'message' => 'OPS_CACHE_CLEAR_TOKEN is not set on the server.',
            ], 503);
        }

        $provided = (string) ($request->query('token') ?? $request->header('X-Ops-Cache-Token', ''));
        if ($provided === '' || ! hash_equals($expected, $provided)) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or missing token.',
            ], 403);
        }

        $ran = [];

        $this->runArtisan('config:clear', $ran);
        $this->runArtisan('cache:clear', $ran);
        $this->runArtisan('route:clear', $ran);
        $this->runArtisan('view:clear', $ran);

        $removedBootstrap = $this->removeBootstrapConfigCache();
        if ($removedBootstrap) {
            $ran[] = 'removed bootstrap/cache/config.php';
        }

        if ($request->boolean('rebuild')) {
            $this->runArtisan('config:cache', $ran);
        }

        return response()->json([
            'success' => true,
            'message' => 'Laravel caches cleared.',
            'rebuilt_config' => $request->boolean('rebuild'),
            'steps' => $ran,
            'time' => now()->toIso8601String(),
        ]);
    }

    /**
     * @param  list<string>  $ran
     */
    private function runArtisan(string $command, array &$ran): void
    {
        Artisan::call($command);
        $ran[] = $command;
    }

    private function removeBootstrapConfigCache(): bool
    {
        $path = base_path('bootstrap/cache/config.php');
        if (! File::isFile($path)) {
            return false;
        }

        return File::delete($path);
    }
}