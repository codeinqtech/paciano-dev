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
import { normalizeAboutIntro } from "./useAboutPageContent";

export type HomeBannerSlide = {
  id: number;
  media_type: "image" | "video";
  url: string;
  sort_order: number;
};

export type HomeFeatureLabel = { line1: string; line2: string };

export type HomeLocationContent = {
  eyebrow: string | null;
  heading_primary: string | null;
  heading_accent: string | null;
  description: string | null;
  landscape_image_url: string | null;
  feature_labels: HomeFeatureLabel[];
};

export type HomeReviewVideo = {
  id: number;
  reviewer_name: string;
  location: string;
  display_title: string | null;
  thumbnail_url: string | null;
  video_url: string | null;
  sort_order: number;
};

export type HomePostcardsSection = {
  section_label: string | null;
  heading_primary: string | null;
  heading_accent: string | null;
  description: string | null;
};

export type HomeAboutContent = {
  heading_line_1: string | null;
  heading_line_2: string | null;
  heading_accent: string | null;
  paragraph_1: string | null;
  /** Second paragraph (About page only). */
  paragraph_2?: string | null;
  home_tagline?: string | null;
  home_teaser_words?: number;
  word_limits?: {
    combined_max: number;
    p1_max: number;
    p2_max: number;
    p1_words: number;
    p2_words: number;
    total_words: number;
  };
  photo_left_url: string | null;
  photo_center_url: string | null;
  photo_right_url: string | null;
};

export type HomeExperienceItemContent = {
  id: number;
  title: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
};

export type HomeExperiencesContent = {
  section: {
    heading_main: string | null;
    heading_accent: string | null;
  } | null;
  items: HomeExperienceItemContent[];
};

export type HomeStayItemContent = {
  id: number;
  slug: string;
  menu_label: string | null;
  button_descriptor: string | null;
  title: string;
  photo_label: string | null;
  description: string | null;
  detail_paragraph_1?: string | null;
  detail_paragraph_2?: string | null;
  photo_1_url: string | null;
  photo_2_url: string | null;
  photo_3_url: string | null;
  photo_4_url?: string | null;
  photo_5_url?: string | null;
  show_photo_1?: boolean;
  show_photo_2?: boolean;
  show_photo_3?: boolean;
  show_photo_4?: boolean;
  show_photo_5?: boolean;
  sort_order: number;
};

export type HomeStaysContent = {
  section: {
    heading_main: string | null;
    heading_accent: string | null;
    intro_text: string | null;
    hero_img?: string | null;
    hero_img_url?: string | null;
    hero_title_1?: string | null;
    hero_title_2?: string | null;
    hero_description?: string | null;
  } | null;
  items: HomeStayItemContent[];
};

export type HomeDiningSlideContent = {
  id: number;
  quote: string | null;
  image_url: string | null;
  sort_order: number;
};

export type HomeDiningContent = {
  section: {
    heading_line_1: string | null;
    heading_line_2: string | null;
    heading_accent: string | null;
    description: string | null;
  } | null;
  slides: HomeDiningSlideContent[];
};

type HomeContentValue = {
  loading: boolean;
  ready: boolean;
  bannerSlides: HomeBannerSlide[];
  location: HomeLocationContent | null;
  reviewVideos: HomeReviewVideo[];
  postcardsSection: HomePostcardsSection | null;
  about: HomeAboutContent | null;
  experiences: HomeExperiencesContent | null;
  stays: HomeStaysContent | null;
  dining: HomeDiningContent | null;
};

const FETCH_TIMEOUT_MS = 12_000;

const emptyLoaded: Omit<HomeContentValue, "loading"> = {
  ready: true,
  bannerSlides: [],
  location: null,
  reviewVideos: [],
  postcardsSection: null,
  about: null,
  experiences: null,
  stays: null,
  dining: null,
};

const defaultValue: HomeContentValue = {
  loading: true,
  ...emptyLoaded,
  ready: false,
};

const HomeContentContext = createContext<HomeContentValue>(defaultValue);

async function fetchJson<T>(
  path: string,
  signal: AbortSignal,
): Promise<T | null> {
  try {
    const res = await fetch(withCmsCacheBust(`${getApiBaseUrl()}${path}`), {
      ...cmsFetchInit(signal),
    });
    if (!res.ok) {
      return null;
    }
    const body = (await res.json()) as { data?: T };
    return body.data ?? null;
  } catch {
    return null;
  }
}

export function HomeContentProvider({ children }: { children: ReactNode }) {
  const [value, setValue] = useState<HomeContentValue>(defaultValue);
  const abortRef = useRef<AbortController | null>(null);

  const load = useCallback((showLoading: boolean) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    if (showLoading) {
      setValue((prev) => ({ ...prev, loading: true }));
    }

    void (async () => {
      let bannerSlides: HomeBannerSlide[] = [];
      let location: HomeLocationContent | null = null;
      let reviewVideos: HomeReviewVideo[] = [];
      let postcardsSection: HomePostcardsSection | null = null;
      let about: HomeAboutContent | null = null;
      let experiences: HomeExperiencesContent | null = null;
      let stays: HomeStaysContent | null = null;
      let dining: HomeDiningContent | null = null;

      try {
        const [b, l, r, p, a, e, s, d] = await Promise.all([
          fetchJson<HomeBannerSlide[]>(
            "/home/banner-slides",
            controller.signal,
          ),
          fetchJson<HomeLocationContent>("/home/location", controller.signal),
          fetchJson<HomeReviewVideo[]>(
            "/home/review-videos",
            controller.signal,
          ),
          fetchJson<HomePostcardsSection>(
            "/home/postcards-section",
            controller.signal,
          ),
          fetchJson<HomeAboutContent>(
            "/home/sections/about",
            controller.signal,
          ),
          fetchJson<HomeExperiencesContent>(
            "/home/sections/experiences",
            controller.signal,
          ),
          fetchJson<HomeStaysContent>(
            "/home/sections/stays",
            controller.signal,
          ),
          fetchJson<HomeDiningContent>(
            "/home/sections/dining",
            controller.signal,
          ),
        ]);
        if (controller.signal.aborted) {
          return;
        }
        bannerSlides = b ?? [];
        location = l;
        reviewVideos = r ?? [];
        postcardsSection = p;
        about = a
          ? normalizeAboutIntro(a as unknown as Record<string, unknown>)
          : null;
        experiences = e;
        stays = s;
        dining = d;

        setValue({
          loading: false,
          ready: true,
          bannerSlides,
          location,
          reviewVideos,
          postcardsSection,
          about,
          experiences,
          stays,
          dining,
        });
      } finally {
        window.clearTimeout(timeout);
      }
    })();
  }, []);

  useEffect(() => {
    load(true);
    return () => abortRef.current?.abort();
  }, [load]);

  useCmsAutoRefresh(useCallback(() => load(false), [load]));

  const memo = useMemo(() => value, [value]);

  return (
    <HomeContentContext.Provider value={memo}>
      {children}
    </HomeContentContext.Provider>
  );
}

export function useHomeContent(): HomeContentValue {
  return useContext(HomeContentContext);
}

export function useHomeBannerSlides(): HomeBannerSlide[] {
  return useHomeContent().bannerSlides;
}

export function useHomeLocation(): HomeLocationContent | null {
  return useHomeContent().location;
}

export function useHomeReviewVideos(): HomeReviewVideo[] {
  return useHomeContent().reviewVideos;
}
