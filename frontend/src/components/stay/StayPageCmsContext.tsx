import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { getApiBaseUrl } from "@/lib/apiBase";
import {
  cmsFetchInit,
  useCmsAutoRefresh,
  withCmsCacheBust,
} from "@/lib/cmsAutoRefresh";

export type StayDayGalleryImage = {
  id: number;
  url: string;
  sort_order: number;
  time: string | null;
  description: string | null;
};

export type StayDaySection = {
  id?: number;
  title: string | null;
  title_two: string | null;
  description: string | null;
  img_gallery: StayDayGalleryImage[];
};

export type StayEscapeSection = {
  id?: number;
  title1: string | null;
  title2: string | null;
  description: string | null;
  background_image: string | null;
};

type StayPageCmsValue = {
  loading: boolean;
  day: StayDaySection | null;
  escape: StayEscapeSection | null;
  refetch: (silent?: boolean) => void;
};

const StayPageCmsContext = createContext<StayPageCmsValue | null>(null);

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(withCmsCacheBust(url), cmsFetchInit());
    if (!res.ok) {
      return null;
    }
    const body = (await res.json()) as { data?: T };
    return body.data ?? null;
  } catch {
    return null;
  }
}

export function StayPageCmsProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [day, setDay] = useState<StayDaySection | null>(null);
  const [escape, setEscape] = useState<StayEscapeSection | null>(null);
  const fetchGeneration = useRef(0);

  const refetch = useCallback((silent = false) => {
    const base = getApiBaseUrl();
    const generation = ++fetchGeneration.current;

    void (async () => {
      if (!silent) {
        setLoading(true);
      }

      const [dayPayload, escapePayload] = await Promise.all([
        fetchJson<StayDaySection>(`${base}/stay-page/day`),
        fetchJson<StayEscapeSection>(`${base}/stay-page/escape`),
      ]);

      if (generation !== fetchGeneration.current) {
        return;
      }

      setDay(dayPayload);
      setEscape(escapePayload);
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    refetch(false);
  }, [refetch]);

  useCmsAutoRefresh(useCallback(() => refetch(true), [refetch]));

  const value = useMemo(
    () => ({
      loading,
      day,
      escape,
      refetch,
    }),
    [loading, day, escape, refetch],
  );

  return (
    <StayPageCmsContext.Provider value={value}>
      {children}
    </StayPageCmsContext.Provider>
  );
}

export function useStayPageCms(): StayPageCmsValue {
  const ctx = useContext(StayPageCmsContext);
  if (!ctx) {
    throw new Error("useStayPageCms must be used within StayPageCmsProvider");
  }
  return ctx;
}