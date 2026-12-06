import { getApiBaseUrl } from "@/lib/apiBase";

/**
 * Generate API endpoint URL.
 * Supports Docker, Laragon and Production.
 */
export const API_URL = (endpoint: string): string => {
  const base = getApiBaseUrl().replace(/\/+$/, "");
  const path = endpoint.replace(/^\/+/, "");

  return `${base}/${path}`;
};