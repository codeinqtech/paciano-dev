import {
  getApiBaseUrl,
  getBackendPublicUrl,
  getSiteOrigin,
} from "@/lib/apiBase";

const BUNDLED_MEDIA_RE =
  /\/media\/(contact-video|hero-videos)\/([^/?#]+)/i;

function extractUploadPath(url: string): string | null {
  const match = url.match(/\/uploads\/(.+)$/i);
  return match ? match[1] : null;
}

function extractStoragePath(url: string): string | null {
  const match = url.match(/\/storage\/(.+)$/i);
  return match ? match[1] : null;
}

function extractBundledMediaPath(url: string): string | null {
  const match = url.match(BUNDLED_MEDIA_RE);
  if (!match) {
    return null;
  }

  return `/media/${match[1]}/${match[2]}`;
}

/**
 * Hero/contact videos live under site `/media/...` on staging/production (Apache static).
 * Local dev uses the Vite `/api` proxy into Laravel's stream route.
 */
function playUrlForBundledMedia(relativePath: string): string {
  const path = relativePath.startsWith("/")
    ? relativePath
    : `/${relativePath}`;

  if (import.meta.env.DEV) {
    return `${getApiBaseUrl()}${path}`;
  }

  return `${getSiteOrigin()}${path}`;
}

/** Public uploads are served from Laravel `public/` (not the Vite `/api` prefix). */
export function resolveMediaUrl(
  url: string | null | undefined,
): string | undefined {
  if (!url) {
    return undefined;
  }

  const base = getBackendPublicUrl();

  if (/^https?:\/\//i.test(url)) {
    const bundled = extractBundledMediaPath(url);
    if (bundled) {
      return playUrlForBundledMedia(bundled);
    }

    const uploadPath = extractUploadPath(url);
    if (uploadPath) {
      return `${base}/uploads/${uploadPath}`;
    }

    const storagePath = extractStoragePath(url);
    if (storagePath) {
      return `${base}/storage/${storagePath}`;
    }

    return url.replace(
      /^(https?:\/\/[^/]+)\/api\/uploads\//i,
      `${base}/uploads/`,
    );
  }

  const bundledRelative = extractBundledMediaPath(
    `/${url.replace(/^\//, "")}`,
  );
  if (bundledRelative) {
    return playUrlForBundledMedia(bundledRelative);
  }

  const trimmed = url.replace(/^\//, "");
  if (trimmed.startsWith("uploads/") || trimmed.startsWith("storage/")) {
    return `${base}/${trimmed}`;
  }

  return `${base}/${trimmed}`;
}