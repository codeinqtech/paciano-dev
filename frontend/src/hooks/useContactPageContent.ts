import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getApiBaseUrl } from "@/lib/apiBase";
import {
  cmsFetchInit,
  useCmsAutoRefresh,
  withCmsCacheBust,
} from "@/lib/cmsAutoRefresh";
import {
  mergeContactDetails,
  mergeContactPage,
  type MergedContactPage,
} from "@/lib/mergeContactContent";
import { normalizeCmsMediaDeep } from "@/utils/resolveMediaUrl";
import type { ContactDetailRecord } from "@/context/ContactPageContext";

export function useContactPageContent() {
  const [loading, setLoading] = useState(true);
  const [cmsPage, setCmsPage] = useState<Record<string, unknown> | null>(null);
  const [cmsDetails, setCmsDetails] = useState<ContactDetailRecord[] | null>(
    null,
  );
  const abortRef = useRef<AbortController | null>(null);

  const page = useMemo(
    () => mergeContactPage(cmsPage) as MergedContactPage & Record<string, unknown>,
    [cmsPage],
  );
  const details = useMemo(
    () => mergeContactDetails(cmsDetails),
    [cmsDetails],
  );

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
          setCmsPage(normalizeCmsMediaDeep(raw));
        }
        if (detailsRes.ok) {
          const body = await detailsRes.json();
          const raw = body.data ?? body;
          const list = (Array.isArray(raw) ? raw : []) as ContactDetailRecord[];
          setCmsDetails(list);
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

  useCmsAutoRefresh(useCallback(() => refetch(false), [refetch]));

  return { loading, page, details, refetch };
}