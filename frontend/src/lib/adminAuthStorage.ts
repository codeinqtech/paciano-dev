/** Clears when all browser tabs for this origin are closed (sessionStorage). */
export const ADMIN_TOKEN_KEY = "paciano_admin_token";

export const AUTH_EXPIRED_EVENT = "paciano:auth-expired";

export function getAuthToken(): string | null {
  const fromSession = sessionStorage.getItem(ADMIN_TOKEN_KEY);
  if (fromSession) {
    return fromSession;
  }

  const legacy = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (legacy) {
    sessionStorage.setItem(ADMIN_TOKEN_KEY, legacy);
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    return legacy;
  }

  return null;
}

export function setAuthToken(token: string | null): void {
  if (token) {
    sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  } else {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  }
}

export function notifyAuthExpired(): void {
  window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
}