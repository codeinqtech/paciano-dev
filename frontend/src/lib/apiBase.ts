const DEV_PROXY_API = "/api";

const DEV_LARAGON_PUBLIC =
  import.meta.env.VITE_DEV_MEDIA_URL?.trim() ||
  "http://paciano-dev-develop.test/paciano-dev/paciano-dev/backend/public";

const DEFAULT_PRODUCTION_API =
  "https://paciano-dev.codeinq.com/backend/public/api";

const DEFAULT_PRODUCTION_PUBLIC =
  "https://paciano-dev.codeinq.com/backend/public";

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "");
}

/**
 * REST API base URL.
 * VITE_API_URL is configured separately in each environment.
 */
export function getApiBaseUrl(): string {
  const fromEnv = import.meta.env.VITE_API_URL?.trim();

  if (fromEnv) {
    return trimTrailingSlash(fromEnv);
  }

  // Laragon development fallback
  if (import.meta.env.DEV) {
    return DEV_PROXY_API;
  }

  // Production fallback
  return DEFAULT_PRODUCTION_API;
}

/**
 * Base URL for uploaded media under Laravel public/.
 */
export function getBackendPublicUrl(): string {
  const fromMedia = import.meta.env.VITE_MEDIA_URL?.trim();

  if (fromMedia) {
    return trimTrailingSlash(fromMedia);
  }

  const fromBackend = import.meta.env.VITE_BACKEND_URL?.trim();

  if (fromBackend) {
    return trimTrailingSlash(fromBackend);
  }

  const fromApi = import.meta.env.VITE_API_URL?.trim();

  if (fromApi) {
    return trimTrailingSlash(
      fromApi.replace(/\/api\/?$/i, "")
    );
  }

  // Laragon development fallback
  if (import.meta.env.DEV) {
    return DEV_LARAGON_PUBLIC;
  }

  // Production fallback
  return DEFAULT_PRODUCTION_PUBLIC;
}