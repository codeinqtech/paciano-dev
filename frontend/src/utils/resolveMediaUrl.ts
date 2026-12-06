import { getBackendPublicUrl } from "@/lib/apiBase";

function extractUploadPath(url: string): string | null {
  const match = url.match(/\/uploads\/(.+)$/i);
  return match ? match[1] : null;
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
    const uploadPath = extractUploadPath(url);
    if (uploadPath) {
      return `${base}/uploads/${uploadPath}`;
    }

    return url.replace(
      /^(https?:\/\/[^/]+)\/api\/uploads\//i,
      `${base}/uploads/`,
    );
  }

  return `${base}/${url.replace(/^\//, "")}`;
}