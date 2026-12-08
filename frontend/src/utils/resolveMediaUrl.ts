import { getApiBaseUrl, getBackendPublicUrl } from "@/lib/apiBase";

function extractUploadPath(url: string): string | null {
  const match = url.match(/\/uploads\/(.+)$/i);
  return match ? match[1] : null;
}

function extractBundledMediaApiPath(url: string): string | null {
  const match = url.match(
    /\/media\/(contact-video|hero-videos)\/([^/?#]+)/i,
  );
  if (!match) {
    return null;
  }

  return `/media/${match[1]}/${match[2]}`;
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
    const bundled = extractBundledMediaApiPath(url);
    if (bundled) {
      return `${getApiBaseUrl()}${bundled}`;
    }

    const uploadPath = extractUploadPath(url);
    if (uploadPath) {
      return `${base}/uploads/${uploadPath}`;
    }

    return url.replace(
      /^(https?:\/\/[^/]+)\/api\/uploads\//i,
      `${base}/uploads/`,
    );
  }

  const bundledRelative = extractBundledMediaApiPath(`/${url.replace(/^\//, "")}`);
  if (bundledRelative) {
    return `${getApiBaseUrl()}${bundledRelative}`;
  }

  return `${base}/${url.replace(/^\//, "")}`;
}