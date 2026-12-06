const DEV_PROXY_API = "/api";

const DEV_LARAGON_PUBLIC =
  import.meta.env.VITE_DEV_MEDIA_URL?.trim() ||
  "http://paciano-dev-develop.test/paciano-dev/backend/public";

const HOSTED_API_PATH = "/backend/public/api";
const HOSTED_PUBLIC_PATH = "/backend/public";

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "");
}

/**
 * REST API base including `/api` suffix.
 * `VITE_API_URL` overrides environment-specific defaults.
 */
export function getApiBaseUrl(): string {
  const fromEnv = import.meta.env.VITE_API_URL?.trim();

  if (fromEnv) {
    return trimTrailingSlash(fromEnv);
  }

  // Docker: API runs on a separate subdomain.
  if (import.meta.env.VITE_DOCKER === "true") {
    return "http://api.paciano.com/api";
  }

  // Laragon: same-origin Vite proxy (`VITE_PROXY_TARGET` in vite.config.ts).
  if (import.meta.env.DEV) {
    return DEV_PROXY_API;
  }

  // Hostinger production.
  if (typeof window !== "undefined" && window.location?.origin) {
    return `${window.location.origin}${HOSTED_API_PATH}`;
  }

  return HOSTED_API_PATH;
}

/** Origin for uploaded media under Laravel `public/`. */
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
    return trimTrailingSlash(fromApi.replace(/\/api\/?$/i, ""));
  }

  // Docker.
  if (import.meta.env.VITE_DOCKER === "true") {
    return "http://api.paciano.com";
  }

  // Laragon.
  if (import.meta.env.DEV) {
    return DEV_LARAGON_PUBLIC;
  }

  // Hostinger production.
  if (typeof window !== "undefined" && window.location?.origin) {
    return `${window.location.origin}${HOSTED_PUBLIC_PATH}`;
  }

  return HOSTED_PUBLIC_PATH;
}