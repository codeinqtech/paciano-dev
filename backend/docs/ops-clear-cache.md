# Clear Laravel cache from the browser (Hostinger / no SSH)

## Setup (once per server)

1. In `backend/.env` on the server, set a long random secret (do **not** commit this value to git):

   ```env
   OPS_CACHE_CLEAR_TOKEN=your-long-random-secret-here
   ```

   Generate locally:

   ```bash
   php -r "echo bin2hex(random_bytes(32));"
   ```

2. Deploy backend code (CI/CD or upload).

3. If you use `php artisan config:cache`, run clear once after adding the token, or delete `bootstrap/cache/config.php` in File Manager.

## URL (staging example)

Replace `YOUR_SECRET` with the value from `.env`.

**Clear only** (reads fresh `.env` on next request):

```
https://paciano-dev.codeinq.com/backend/public/ops/clear-cache?token=YOUR_SECRET
```

**Clear + rebuild config cache** (production habit):

```
https://paciano-dev.codeinq.com/backend/public/ops/clear-cache?token=YOUR_SECRET&rebuild=1
```

## Response

JSON example on success:

```json
{
  "success": true,
  "message": "Laravel caches cleared.",
  "rebuilt_config": false,
  "steps": ["..."],
  "time": "2026-..."
}
```

## Security

- Without a correct token → `403`.
- If `OPS_CACHE_CLEAR_TOKEN` is empty on the server → `503` (endpoint disabled).
- Do not share the URL with token in public channels.
- Optional header instead of query: `X-Ops-Cache-Token: YOUR_SECRET`