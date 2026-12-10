import { useCallback, useEffect, useRef, useState } from "react";
import { getApiBaseUrl } from "@/lib/apiBase";
import {
  cmsFetchInit,
  fetchCmsJson,
  useCmsAutoRefresh,
  withCmsCacheBust,
} from "@/lib/cmsAutoRefresh";
export interface PrivacyPolicyData {
  id: number;
  banner: string | null;
  banner_url: string | null;
  banner_slogan: string | null;
  hero_eyebrow: string | null;
  hero_title: string | null;
  banner_description: string | null;
  introduction: string | null;
  last_updated: string | null;
  contact_email: string | null;
  sections: {
    id: number;
    icon: string;
    title: string;
    description: string;
    is_active: boolean;
    sort_order: number;
  }[];
}

type PrivacyPolicyApiResponse = {
  success?: boolean;
  data: PrivacyPolicyData | null;
};

export function usePrivacyPolicyContent() {
  const [data, setData] = useState<PrivacyPolicyData | null>(null);
  const [ready, setReady] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const refetch = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    fetch(
      withCmsCacheBust(`${getApiBaseUrl()}/privacy-policy`),
      cmsFetchInit(controller.signal),
    )
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((body: PrivacyPolicyApiResponse) => {
        if (controller.signal.aborted) return;
        setData(body?.data ?? null);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setData(null);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setReady(true);
      });
  }, []);

  useEffect(() => {
    refetch();
    return () => abortRef.current?.abort();
  }, [refetch]);

  useCmsAutoRefresh(refetch);

  return { data, loading: !ready, refetch };
}

/** Shared fetch for one-off reads; prefer the hook on public pages. */
export async function fetchPrivacyPolicyData(): Promise<PrivacyPolicyData | null> {
  const body = await fetchCmsJson<PrivacyPolicyApiResponse>("/privacy-policy");
  return body?.data ?? null;
}