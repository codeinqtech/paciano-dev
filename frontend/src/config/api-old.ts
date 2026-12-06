import { getApiBaseUrl } from "@/lib/apiBase";

/** @deprecated Prefer `getApiBaseUrl()` directly */
export const API_URL = (endpoint: string) => {
  const base = getApiBaseUrl();
  const path = endpoint.replace(/^\/+/, "");
  return `${base}/${path}`;
};