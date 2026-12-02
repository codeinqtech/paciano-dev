/** Shared across tabs (admin may open links in a new tab). */
export const ADMIN_TOKEN_KEY = "paciano_admin_token";

export const AUTH_EXPIRED_EVENT = "paciano:auth-expired";

export const AUTH_TOKEN_EVENT = "paciano:auth-token-updated";

export function getAuthToken(): string | null {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAuthToken(token: string | null): void {
  if (token) {
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  }
  sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  window.dispatchEvent(new Event(AUTH_TOKEN_EVENT));
}

export function notifyAuthExpired(): void {
  window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
}