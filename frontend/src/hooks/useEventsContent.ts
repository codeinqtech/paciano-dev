import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { mergeEventsContent } from "@/lib/mergeEventsContent";
import { getApiBaseUrl } from "@/lib/apiBase";
import {
  cmsFetchInit,
  useCmsAutoRefresh,
  withCmsCacheBust,
} from "@/lib/cmsAutoRefresh";
import { normalizeCmsMediaDeep } from "@/utils/resolveMediaUrl";

export type EventsLandingCms = {
  hero_kicker: string | null;
  hero_title_main: string | null;
  hero_title_accent: string | null;
  hero_description: string | null;
  hero_banner_url: string | null;
};

export type EventsTypePreviewCms = {
  slug: string;
  eyebrow: string | null;
  title_main: string | null;
  title_accent: string | null;
  description: string | null;
};

export type EventsAdvantageSlideCms = {
  id: number;
  title: string | null;
  description: string | null;
  image_url: string | null;
  sort_order: number;
};

export type EventsExperienceItemCms = {
  id: number;
  category_slug: string;
  title: string;
  description: string | null;
  icon_key: string | null;
  image_url: string | null;
  show_on_landing: boolean;
  sort_order: number;
  is_active?: boolean;
};

export type EventsAdvantageImageCms = {
  id: number;
  category_slug: string;
  title: string | null;
  image_url: string | null;
  show_on_landing: boolean;
  sort_order: number;
};

export type EventsVenueItemCms = {
  id: number;
  category_slug: string;
  title: string;
  description: string | null;
  image_url: string | null;
  capacity: string | null;
  setup: string | null;
  sort_order: number;
};

export type EventsCategoryCms = {
  page: {
    slug: string;
    hero: {
      event_type: string | null;
      title_line1: string | null;
      title_line2: string | null;
      description: string | null;
      image_url: string | null;
      cta_text: string | null;
      cta_href: string | null;
    };
    advantage: {
      eyebrow: string | null;
      title_line1: string | null;
      title_line2: string | null;
      description: string | null;
    };
    venues: {
      eyebrow: string | null;
      title1: string | null;
      title2: string | null;
      description: string | null;
    };
  };
  experience_items: EventsExperienceItemCms[];
  advantage_images: EventsAdvantageImageCms[];
  venue_items: EventsVenueItemCms[];
  landing_preview_image_url: string | null;
};

export type EventsContentCms = {
  landing: EventsLandingCms;
  type_previews: EventsTypePreviewCms[];
  advantage_slides: EventsAdvantageSlideCms[];
  categories: {
    corporate: EventsCategoryCms;
    wedding: EventsCategoryCms;
  };
};

export function useEventsContent() {
  const [data, setData] = useState<EventsContentCms | null>(null);
  const [ready, setReady] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const refetch = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const base = getApiBaseUrl();

    fetch(
      withCmsCacheBust(`${base}/events/content`),
      cmsFetchInit(controller.signal),
    )
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((body: { data?: EventsContentCms | null }) => {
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

  const content = useMemo(() => mergeEventsContent(data), [data]);

  return { data: content, ready, loading: !ready };
}