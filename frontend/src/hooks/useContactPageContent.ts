import { useCallback, useEffect, useRef, useState } from "react";
import { getApiBaseUrl } from "@/lib/apiBase";
import {
  cmsFetchInit,
  useCmsAutoRefresh,
  withCmsCacheBust,
} from "@/lib/cmsAutoRefresh";
import type {
  ContactDetailRecord,
  ContactPageRecord,
} from "@/context/ContactPageContext";
import {
  DEFAULT_CONTACT_DETAILS,
  DEFAULT_CONTACT_PAGE,
  mergeContactDetails,
  mergeContactPage,
} from "@/data/cmsDefaults/contact";

export function useContactPageContent() {
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState<ContactPageRecord>(DEFAULT_CONTACT_PAGE);
  const [details, setDetails] =
    useState<ContactDetailRecord[]>(DEFAULT_CONTACT_DETAILS);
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
          const raw = (body.data ?? body) as Record<string, unknown>;
          setPage(mergeContactPage(raw));
        }

        if (detailsRes.ok) {
          const body = await detailsRes.json();
          const raw = body.data ?? body;
          const list = (Array.isArray(raw) ? raw : []) as ContactDetailRecord[];
          setDetails(mergeContactDetails(list));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
  }, []);

  useEffect(() => {
    refetch(true);
    return () => abortRef.current?.abort();
  }, [refetch]);

  useCmsAutoRefresh(() => refetch(false));

  return { loading, page, details, refetch };
}