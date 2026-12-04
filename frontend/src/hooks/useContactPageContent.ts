import { useCallback, useEffect, useRef, useState } from "react";
import { getApiBaseUrl } from "@/lib/apiBase";
import { cmsFetchInit, withCmsCacheBust } from "@/lib/cmsAutoRefresh";
import type {
  ContactDetailRecord,
  ContactPageRecord,
} from "@/context/ContactPageContext";

export function useContactPageContent() {
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState<ContactPageRecord | null>(null);
  const [details, setDetails] = useState<ContactDetailRecord[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  const refetch = useCallback((showLoading: boolean) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    if (showLoading) setLoading(true);
    const base = getApiBaseUrl();

    Promise.all([
      fetch(withCmsCacheBust(`${base}/contact-page`), cmsFetchInit(controller.signal)),
      fetch(
        withCmsCacheBust(`${base}/contact-details`),
        cmsFetchInit(controller.signal),
      ),
    ])
      .then(async ([pageRes, detailsRes]) => {
        if (controller.signal.aborted) return;
        if (pageRes.ok) {
          const body = await pageRes.json();
          const data = (body.data ?? body) as ContactPageRecord;
          setPage(data);
        }
        if (detailsRes.ok) {
          const body = await detailsRes.json();
          const raw = body.data ?? body;
          const list = (Array.isArray(raw) ? raw : []) as ContactDetailRecord[];
          setDetails(
            list
              .filter((item) => Boolean(item.is_active))
              .sort((a, b) => a.sort_order - b.sort_order),
          );
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });
  }, []);

  useEffect(() => {
    refetch(true);
    return () => abortRef.current?.abort();
  }, [refetch]);

  return { loading, page, details, refetch };
}