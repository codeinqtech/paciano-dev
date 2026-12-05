import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { mergeGalleryContent } from "@/lib/mergeGalleryContent";
import { getApiBaseUrl } from "@/lib/apiBase";
import {
  cmsFetchInit,
  useCmsAutoRefresh,
  withCmsCacheBust,
} from "@/lib/cmsAutoRefresh";
import { normalizeCmsMediaDeep } from "@/utils/resolveMediaUrl";

export type GalleryPageCms = {
  hero_eyebrow: string | null;
  hero_title: string | null;
  hero_subtitle: string | null;
  hero_banner_url: string | null;
  moments_eyebrow: string | null;
  all_moments_label: string | null;
  closing_image_url: string | null;
  closing_line_primary: string | null;
  closing_line_accent: string | null;
};

export type GalleryCategoryCms = {
  id: number;
  slug: string;
  label: string;
  icon_prefix: string | null;
  sort_order: number;
  is_active?: boolean;
};

export type GalleryItemCms = {
  id: number;
  category_id: number;
  category_slug: string | null;
  category_label: string | null;
  title: string | null;
  alt_text: string | null;
  image_url: string | null;
  sort_order: number;
};

export type GalleryContentCms = {
  page: GalleryPageCms;
  categories: GalleryCategoryCms[];
  items: GalleryItemCms[];
};

export function useGalleryContent() {
  const [data, setData] = useState<GalleryContentCms | null>(null);
  const [ready, setReady] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const refetch = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const base = getApiBaseUrl();

    fetch(
      withCmsCacheBust(`${base}/gallery/content`),
      cmsFetchInit(controller.signal),
    )
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((body: { data?: GalleryContentCms | null }) => {
        if (controller.signal.aborted) return;
        if (body.data == null) return;
        setData(
          normalizeCmsMediaDeep({
            page: body.data.page,
            categories: body.data.categories ?? [],
            items: body.data.items ?? [],
          }),
        );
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

  const content = useMemo(() => mergeGalleryContent(data), [data]);

  return { data: content, ready, loading: !ready };
}