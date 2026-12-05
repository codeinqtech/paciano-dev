import { useEffect, useRef } from "react";

const IDLE_MS = 30 * 60 * 1000;

/**
 * Logs out after 30 minutes without pointer/keyboard/scroll activity.
 */
export function useAdminIdleLogout(
  active: boolean,
  onIdle: () => void,
  idleMs: number = IDLE_MS,
) {
  const onIdleRef = useRef(onIdle);
  onIdleRef.current = onIdle;

  useEffect(() => {
    if (!active) {
      return;
    }

    let timer = window.setTimeout(() => {
      onIdleRef.current();
    }, idleMs);

    const reset = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        onIdleRef.current();
      }, idleMs);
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
      reset();
    };

    events.forEach((name) => {
      window.addEventListener(name, reset, { passive: true });
    });
    window.addEventListener("mousemove", onMouseMove, { passive: true });

    return () => {
      window.clearTimeout(timer);
      events.forEach((name) => {
        window.removeEventListener(name, reset);
      });
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, [active, idleMs]);
}