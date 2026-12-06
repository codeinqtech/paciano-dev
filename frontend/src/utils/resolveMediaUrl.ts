import { getBackendPublicUrl } from "@/lib/apiBase";

/** Turn API absolute media URLs into same-origin paths for Vite dev proxy. */
function devProxiedPath(absoluteUrl: string): string | undefined {
  try {
    const pathname = new URL(absoluteUrl).pathname;

    const fromPublic = pathname.match(
      /\/backend\/public(\/(?:uploads|media)\/.*)$/i,
    );
    if (fromPublic) {
      return fromPublic[1];
    }

    const uploadsIdx = pathname.indexOf("/uploads/");
    if (uploadsIdx >= 0) {
      return pathname.slice(uploadsIdx);
    }

    const mediaIdx = pathname.indexOf("/media/");
    if (mediaIdx >= 0) {
      return pathname.slice(mediaIdx);
    }
  } catch {
    /* ignore */
  }

  return undefined;
}

/** Public uploads are served from Laravel `public/` (not the Vite `/api` prefix). */
export function resolveMediaUrl(
  url: string | null | undefined,
): string | undefined {
  if (!url) {
    return undefined;
  }

  if (/^https?:\/\//i.test(url)) {
    if (import.meta.env.DEV) {
      const proxied = devProxiedPath(url);
      if (proxied) {
        return proxied;
      }
    }

    return url.replace(
      /^(https?:\/\/[^/]+)\/api\/uploads\//i,
      "$1/backend/public/uploads/",
    );
  }

  const base = getBackendPublicUrl();
  const path = url.replace(/^\//, "");

  if (!base) {
    return `/${path}`;
  }

  return `${base.replace(/\/$/, "")}/${path}`;
}

function isMediaAssetField(key: string): boolean {
  if (key === "url" || key.endsWith("_url")) {
    return true;
  }

  return /(^|_)(banner_image|image|video)(_|$)/i.test(key);
}

function looksLikeCmsMedia(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) {
    return false;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return (
      /\/backend\/public\//i.test(trimmed) ||
      /\/(uploads|media)\//i.test(trimmed)
    );
  }

  return /^\/?(uploads|media)\//i.test(trimmed);
}

/** Rewrite Laravel absolute media URLs for the current dev server / production origin. */
export function normalizeCmsMediaDeep<T>(value: T): T {
  if (value === null || value === undefined) {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => normalizeCmsMediaDeep(item)) as T;
  }

  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      if (
        typeof child === "string" &&
        looksLikeCmsMedia(child) &&
        (isMediaAssetField(key) || /^https?:\/\//i.test(child.trim()))
      ) {
        out[key] = resolveMediaUrl(child) ?? child;
      } else {
        out[key] = normalizeCmsMediaDeep(child);
      }
    }
    return out as T;
  }

  return value;
}