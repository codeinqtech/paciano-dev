import { useCallback, useEffect, useRef, useState } from "react";
import { getApiBaseUrl } from "@/lib/apiBase";
import {
  cmsFetchInit,
  useCmsAutoRefresh,
  withCmsCacheBust,
} from "@/lib/cmsAutoRefresh";
import {
  getDefaultTermsPageData,
  resolveTermsPageData,
  type ResolvedTermsPageData,
} from "@/content/termsAndConditionsDefaults";

type TermsApiPayload = {
  id?: number;
  banner: string | null;
  banner_url: string | null;
  content: string | null;
  last_updated?: string | null;
  contact_help_text?: string | null;
  contact_email?: string | null;
  sections: Array<{
    id: number;
    icon: string | null;
    label: string;
    content: string | null;
    is_active: boolean | number | string;
    sort_order?: number;
  }>;
} | null;

type TermsApiResponse = {
  success?: boolean;
  data: TermsApiPayload;
};

export function useTermsAndConditionsContent() {
  const [pageData, setPageData] = useState<ResolvedTermsPageData>(() =>
    getDefaultTermsPageData(),
  );
  const [ready, setReady] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const refetch = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    fetch(
      withCmsCacheBust(`${getApiBaseUrl()}/terms-and-conditions`),
      cmsFetchInit(controller.signal),
    )
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((body: TermsApiResponse) => {
        if (controller.signal.aborted) return;
        setPageData(resolveTermsPageData(body?.data ?? null));
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setPageData(getDefaultTermsPageData());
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

  return { pageData, loading: !ready, refetch };
}