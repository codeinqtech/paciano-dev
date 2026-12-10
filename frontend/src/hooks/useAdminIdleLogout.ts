import { useEffect, useRef } from "react";
import {
  ADMIN_IDLE_EXTENDED_EVENT,
  ADMIN_IDLE_MS,
  ADMIN_IDLE_WARN_AT_KEY,
  ADMIN_IDLE_WARN_EVENT,
  ADMIN_IDLE_WARN_GRACE_MS,
  ADMIN_LAST_ACTIVITY_KEY,
  getAdminIdleWarnAt,
  getAdminLastActivity,
  startAdminIdleWarning,
  touchAdminActivity,
} from "@/lib/adminIdleSession";

const CHECK_INTERVAL_MS = 4_000;

/**
 * Cross-tab idle handling: any admin tab activity extends the session for all tabs.
 * After {@link ADMIN_IDLE_MS} without activity in any tab, `onWarning` runs once.
 * If the user does not continue within the grace period, `onLogout` runs.
 */
export function useAdminIdleLogout(
  active: boolean,
  onWarning: () => void,
  onLogout: () => void,
  idleMs: number = ADMIN_IDLE_MS,
  graceMs: number = ADMIN_IDLE_WARN_GRACE_MS,
) {
  const onWarningRef = useRef(onWarning);
  const onLogoutRef = useRef(onLogout);
  onWarningRef.current = onWarning;
  onLogoutRef.current = onLogout;

  useEffect(() => {
    if (!active) {
      return;
    }

    touchAdminActivity();

    let warningOpen = false;
    let logoutTriggered = false;

    const runCheck = () => {
      if (logoutTriggered) return;

      const last = getAdminLastActivity();
      const idleFor = Date.now() - last;

      if (idleFor < idleMs) {
        warningOpen = false;
        return;
      }

      let warnAt = getAdminIdleWarnAt();
      if (!warnAt) {
        warnAt = startAdminIdleWarning();
      }

      if (!warningOpen) {
        warningOpen = true;
        onWarningRef.current();
      }

      if (Date.now() - warnAt >= graceMs) {
        logoutTriggered = true;
        onLogoutRef.current();
      }
    };

    const bumpActivity = () => {
      touchAdminActivity();
      warningOpen = false;
    };

    const events = [
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
      "click",
    ] as const;

    let lastMove = 0;
    const onMouseMove = () => {
      const now = Date.now();
      if (now - lastMove < 60_000) {
        return;
      }
      lastMove = now;
      bumpActivity();
    };

    events.forEach((name) => {
      window.addEventListener(name, bumpActivity, { passive: true });
    });
    window.addEventListener("mousemove", onMouseMove, { passive: true });

    const onStorage = (event: StorageEvent) => {
      if (
        event.key !== ADMIN_LAST_ACTIVITY_KEY &&
        event.key !== ADMIN_IDLE_WARN_AT_KEY
      ) {
        return;
      }
      if (event.key === ADMIN_LAST_ACTIVITY_KEY) {
        warningOpen = false;
      }
      runCheck();
    };

    const onExtended = () => {
      warningOpen = false;
    };

    const onWarnSync = () => {
      runCheck();
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener(ADMIN_IDLE_EXTENDED_EVENT, onExtended);
    window.addEventListener(ADMIN_IDLE_WARN_EVENT, onWarnSync);

    const intervalId = window.setInterval(runCheck, CHECK_INTERVAL_MS);
    runCheck();

    return () => {
      window.clearInterval(intervalId);
      events.forEach((name) => {
        window.removeEventListener(name, bumpActivity);
      });
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(ADMIN_IDLE_EXTENDED_EVENT, onExtended);
      window.removeEventListener(ADMIN_IDLE_WARN_EVENT, onWarnSync);
    };
  }, [active, idleMs, graceMs]);
}