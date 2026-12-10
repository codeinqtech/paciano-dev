export const ADMIN_LAST_ACTIVITY_KEY = "paciano_admin_last_activity";
export const ADMIN_IDLE_WARN_AT_KEY = "paciano_admin_idle_warn_at";

export const ADMIN_IDLE_EXTENDED_EVENT = "paciano:admin-idle-extended";
export const ADMIN_IDLE_WARN_EVENT = "paciano:admin-idle-warn";

/** Inactivity before the session warning appears. */
export const ADMIN_IDLE_MS = 30 * 60 * 1000;

/** Time to choose Continue or be logged out after the warning. */
export const ADMIN_IDLE_WARN_GRACE_MS = 2 * 60 * 1000;

export function getAdminLastActivity(): number {
  const raw = localStorage.getItem(ADMIN_LAST_ACTIVITY_KEY);
  const parsed = raw ? Number(raw) : NaN;
  return Number.isFinite(parsed) ? parsed : Date.now();
}

export function getAdminIdleWarnAt(): number | null {
  const raw = localStorage.getItem(ADMIN_IDLE_WARN_AT_KEY);
  if (!raw) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

export function touchAdminActivity(): void {
  const now = Date.now();
  localStorage.setItem(ADMIN_LAST_ACTIVITY_KEY, String(now));
  localStorage.removeItem(ADMIN_IDLE_WARN_AT_KEY);
  window.dispatchEvent(new Event(ADMIN_IDLE_EXTENDED_EVENT));
}

export function startAdminIdleWarning(): number {
  const existing = getAdminIdleWarnAt();
  if (existing) {
    return existing;
  }
  const now = Date.now();
  localStorage.setItem(ADMIN_IDLE_WARN_AT_KEY, String(now));
  window.dispatchEvent(new Event(ADMIN_IDLE_WARN_EVENT));
  return now;
}

export function clearAdminIdleSessionMarkers(): void {
  localStorage.removeItem(ADMIN_LAST_ACTIVITY_KEY);
  localStorage.removeItem(ADMIN_IDLE_WARN_AT_KEY);
}

export function getAdminIdleMsRemaining(): number {
  const last = getAdminLastActivity();
  return Math.max(0, ADMIN_IDLE_MS - (Date.now() - last));
}

export function getAdminIdleGraceMsRemaining(): number {
  const warnAt = getAdminIdleWarnAt();
  if (!warnAt) return ADMIN_IDLE_WARN_GRACE_MS;
  return Math.max(0, ADMIN_IDLE_WARN_GRACE_MS - (Date.now() - warnAt));
}