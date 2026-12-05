import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { mergeDiningContent } from "@/lib/mergeDiningContent";
import { getApiBaseUrl } from "@/lib/apiBase";
import {
  cmsFetchInit,
  useCmsAutoRefresh,
  withCmsCacheBust,
} from "@/lib/cmsAutoRefresh";
import { normalizeCmsMediaDeep } from "@/utils/resolveMediaUrl";

export type DiningPageCms = {
  hero_eyebrow: string | null;
  hero_title_main: string | null;
  hero_title_accent: string | null;
  hero_description: string | null;
  hero_banner_url: string | null;
  flavours_eyebrow: string | null;
  flavours_title_main: string | null;
  flavours_title_accent: string | null;
  flavours_description: string | null;
  spaces_heading: string | null;
  spaces_subtitle: string | null;
};

export type DiningHighlightCms = {
  id: number;
  title: string;
  description: string | null;
  icon_key: string | null;
  sort_order: number;
};

export type DiningSpaceFeatureCms = {
  icon_key?: string | null;
  label?: string | null;
};

export type DiningSpaceCms = {
  id: number;
  slug: string;
  title: string;
  short_description: string | null;
  description: string | null;
  image_url: string | null;
  features: DiningSpaceFeatureCms[];
  sort_order: number;
};

export type DiningContentCms = {
  page: DiningPageCms;
  highlights: DiningHighlightCms[];
  spaces: DiningSpaceCms[];
};

export function useDiningPageContent() {
  const [data, setData] = useState<DiningContentCms | null>(null);
  const [ready, setReady] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const refetch = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    fetch(
      withCmsCacheBust(`${getApiBaseUrl()}/dining/content`),
      cmsFetchInit(controller.signal),
    )
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((body: { data?: DiningContentCms | null }) => {
        if (controller.signal.aborted) return;
        if (body.data) setData(normalizeCmsMediaDeep(body.data));
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setReady(true);
      });
  }, []);

  useEffect(() => {
    refetch();
    return () => abortRef.current?.abort();
  }, [refetch]);

  useCmsAutoRefresh(refetch);

  const content = useMemo(() => mergeDiningContent(data), [data]);

  return { data: content, loading: !ready };
}