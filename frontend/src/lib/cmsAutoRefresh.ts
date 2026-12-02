import { useEffect } from "react";

/** How often open public pages re-fetch CMS JSON (admin changes appear without manual refresh). */
export const CMS_REFETCH_INTERVAL_MS = 30_000;

export function withCmsCacheBust(url: string): string {
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}_=${Date.now()}`;
}

export function cmsFetchInit(signal?: AbortSignal): RequestInit {
  return {
    headers: { Accept: "application/json" },
    cache: "no-store",
    signal,
  };
}

/**
 * Re-run `refetch` when the tab becomes visible and on a light interval while visible.
 */
export function useCmsAutoRefresh(refetch: () => void): void {
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === "visible") {
        refetch();
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        refetch();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    const intervalId = window.setInterval(tick, CMS_REFETCH_INTERVAL_MS);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearInterval(intervalId);
    };
  }, [refetch]);
}