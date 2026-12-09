# Live / staging video playback (Hostinger)

## Symptom

- Contact or hero video: `GET /api/media/contact-video/...` → **500**
- Review postcard video: `GET /backend/public/uploads/reviews/...` → **404**

## Cause (typical)

1. **Bundled videos** (contact + hero) are stored under `public_html/paciano/media/`, but the SPA forced playback through Laravel `/api/media/...`. On shared hosting, PHP often cannot read files outside `backend/public` (`open_basedir`), which produced **500**.
2. **Review videos** are stored under `backend/public/uploads/reviews/`. A **404** means the file is missing on disk (upload failed, wrong year folder, or permissions).

## Server layout

| Content        | Disk path (live) |
|----------------|------------------|
| Contact video  | `/home/.../public_html/paciano/media/contact-video/` |
| Hero videos    | `/home/.../public_html/paciano/media/hero-videos/` |
| Review videos  | `/home/.../public_html/paciano/backend/public/uploads/reviews/{year}/` |

## Required `.env` (live `backend/.env`)

```env
CONTACT_VIDEO_PATH=/home/u688571317/domains/codeinq.com/public_html/paciano/media/contact-video
CONTACT_VIDEO_URL=https://paciano-dev.codeinq.com/media/contact-video
HERO_VIDEO_PATH=/home/u688571317/domains/codeinq.com/public_html/paciano/media/hero-videos
HERO_VIDEO_URL=https://paciano-dev.codeinq.com/media/hero-videos
MEDIA_URL=https://paciano-dev.codeinq.com/backend/public
```

After editing: `php artisan config:clear` and `php artisan config:cache` (or use `ops/clear-cache` if configured).

Root `.htaccess` does **not** need a special rule for `/media/` — if the file exists on disk, Apache serves it before the React fallback.

## One-time fixes on the server (File Manager or SSH)

```bash
cd /home/u688571317/domains/codeinq.com/public_html/paciano/backend

mkdir -p ../media/hero-videos ../media/contact-video
mkdir -p public/media
ln -sfn ../../media/hero-videos public/media/hero-videos
ln -sfn ../../media/contact-video public/media/contact-video

chmod -R 775 public/uploads ../media/hero-videos ../media/contact-video
```

## Upload failures

- Ensure folders are writable (see above).
- PHP: `upload_max_filesize` and `post_max_size` ≥ **50M** for videos.
- `ffmpeg` is optional; without it the original file is stored as `.mp4`.
- **Postcards review videos:** stored under `backend/public/uploads/reviews/{year}/`. Without ffmpeg, the API uses a neutral WebP placeholder thumbnail (or upload your own thumbnail in the admin form).

### Admin `POST .../review-videos/{id}` returns 500

Usually one of:

1. **No ffmpeg** and auto-thumbnail used to throw (fixed in code — deploy latest backend).
2. **`uploads/reviews` not writable** — `chmod -R 775 backend/public/uploads`.
3. **Video too large for PHP** — increase `upload_max_filesize` / `post_max_size` in hPanel → PHP configuration.

## After deploy

The frontend should request:

`https://paciano-dev.codeinq.com/media/contact-video/{filename}.mp4`

—not `/api/media/...`—when `CONTACT_VIDEO_URL` is set.

Verify in the browser: open the direct `/media/contact-video/...` URL; it should return **200** and play without hitting Laravel.