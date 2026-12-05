import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { mergeAboutPageContent } from "@/lib/mergeAboutPageContent";
import { getApiBaseUrl } from "@/lib/apiBase";
import {
  cmsFetchInit,
  useCmsAutoRefresh,
  withCmsCacheBust,
} from "@/lib/cmsAutoRefresh";
import type { HomeAboutContent, HomeExperiencesContent } from "./useHomeContent";
import { normalizeCmsMediaDeep } from "@/utils/resolveMediaUrl";

export type AboutContentBlock = {
  section_key: string;
  eyebrow: string | null;
  heading_line_1: string | null;
  heading_line_2: string | null;
  heading_accent: string | null;
  body_text: string | null;
  image_url: string | null;
};

export type AboutValueItem = {
  id: number;
  title: string;
  description: string | null;
  icon_key: string;
  sort_order: number;
};

export type AboutPageContent = {
  intro: HomeAboutContent | null;
  experiences: HomeExperiencesContent | null;
  blocks: Record<string, AboutContentBlock>;
  values: AboutValueItem[];
};

const emptyCms: AboutPageContent = {
  intro: null,
  experiences: null,
  blocks: {},
  values: [],
};

export function normalizeAboutIntro(
  raw: Record<string, unknown> | null,
): HomeAboutContent | null {
  if (!raw) return null;
  return {
    heading_line_1: (raw.heading_line_1 as string) ?? null,
    heading_line_2: (raw.heading_line_2 as string) ?? null,
    heading_accent: (raw.heading_accent as string) ?? null,
    paragraph_1: (raw.paragraph_1 as string) ?? null,
    paragraph_2: (raw.paragraph_2 as string) ?? null,
    home_tagline: (raw.home_tagline as string) ?? null,
    home_teaser_words: (raw.home_teaser_words as number) ?? 42,
    word_limits: raw.word_limits as HomeAboutContent["word_limits"],
    photo_left_url: (raw.photo_left_url as string) ?? null,
    photo_center_url: (raw.photo_center_url as string) ?? null,
    photo_right_url: (raw.photo_right_url as string) ?? null,
  };
}

export function useAboutPageContent() {
  const [loading, setLoading] = useState(true);
  const [cms, setCms] = useState<AboutPageContent | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const refetch = useCallback((showLoading: boolean) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    if (showLoading) setLoading(true);

    fetch(withCmsCacheBust(`${getApiBaseUrl()}/about/page`), {
      ...cmsFetchInit(controller.signal),
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(
        (res: {
          data: {
            intro: Record<string, unknown> | null;
            experiences: HomeExperiencesContent | null;
            blocks: Record<string, AboutContentBlock>;
            values: AboutValueItem[];
          } | null;
        }) => {
          if (controller.signal.aborted) return;
          const payload = res.data;
          if (!payload) {
            setCms(null);
            return;
          }
          setCms(
            normalizeCmsMediaDeep({
              intro: normalizeAboutIntro(payload.intro),
              experiences: payload.experiences ?? null,
              blocks: payload.blocks ?? {},
              values: payload.values ?? [],
            }),
          );
        },
      )
      .catch(() => {
        if (!controller.signal.aborted) setCms(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
  }, []);

  useEffect(() => {
    refetch(true);
    return () => abortRef.current?.abort();
  }, [refetch]);

  useCmsAutoRefresh(useCallback(() => refetch(false), [refetch]));

  const data = useMemo(() => mergeAboutPageContent(cms), [cms]);

  return { loading, ...data };
}