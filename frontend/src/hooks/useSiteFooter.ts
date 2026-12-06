import { useCallback, useEffect, useRef, useState } from "react";
import { getApiBaseUrl } from "@/lib/apiBase";
import {
  PACIANO_GOOGLE_MAPS_PLACE_URL,
  PACIANO_MAP_LAT,
  PACIANO_MAP_LNG,
} from "@/lib/pacianoGoogleMaps";
import {
  cmsFetchInit,
  useCmsAutoRefresh,
  withCmsCacheBust,
} from "@/lib/cmsAutoRefresh";

export type FooterSettings = {
  id?: number;
  intro_paragraph: string | null;
  map_address: string | null;
  map_latitude: number | null;
  map_longitude: number | null;
  map_title: string | null;
  map_subtitle: string | null;
  map_description: string | null;
  location_eyebrow: string | null;
  location_heading: string | null;
  location_subtitle: string | null;
  location_description: string | null;
  maps_link: string | null;
};

export type FooterSocialLink = {
  id: number;
  platform: string;
  url: string;
  sort_order: number;
  openInNewTab?: boolean;
};

export type FooterLocationInfo = {
  id: number;
  info_label: string;
  info_value: string;
  info_icon: string;
  sort_order: number;
};

export type SiteFooterData = {
  settings: FooterSettings | null;
  social: FooterSocialLink[];
  location_info: FooterLocationInfo[];
};

const DEFAULT_INTRO =
  "A quiet retreat in the heart of Dooars, shaped by forest mornings, riverside stillness and the timeless rhythm of nature. Come away from the ordinary and return to what matters.";

const DEFAULT_SETTINGS: FooterSettings = {
  intro_paragraph: DEFAULT_INTRO,
  map_address:
    "Para: Banshbari, Vill: Manabari tea garden, Oodlabari, Ps: Malbazar, Dist: Jalpaiguri, State: West Bengal 735222",
  map_latitude: PACIANO_MAP_LAT,
  map_longitude: PACIANO_MAP_LNG,
  map_title: "Manabari, Oodlabari",
  map_subtitle: "Jalpaiguri, West Bengal, India",
  map_description:
    "A serene location at the edge of the Himalayas, perfectly connected yet wonderfully secluded.",
  location_eyebrow: "Our Location",
  location_heading: "Find Your Way Here",
  location_subtitle: "Manabari Tea Garden, Oodlabari — Jalpaiguri, West Bengal",
  location_description:
    "Tucked within the emerald foothills of the Eastern Himalayas, Paciano sits at Manabari tea garden near Oodlabari — accessible from Siliguri and Alipurduar, a journey as scenic as the destination itself.",
  maps_link: PACIANO_GOOGLE_MAPS_PLACE_URL,
};

const DEFAULT_SOCIAL: FooterSocialLink[] = [
  { id: 0, platform: "instagram", url: "https://www.instagram.com/paciano.in/", sort_order: 10 },
  { id: 0, platform: "facebook", url: "https://www.facebook.com/pacianoresortindia", sort_order: 20 },
  { id: 0, platform: "youtube", url: "https://www.youtube.com/@pacianoresort", sort_order: 30 },
  { id: 0, platform: "linkedin", url: "https://www.linkedin.com/company/paciano", sort_order: 40 },
];

const DEFAULT_LOCATION_INFO: FooterLocationInfo[] = [
  {
    id: 0,
    info_label: "Gorumara National Park",
    info_value: "12 km",
    info_icon: "car",
    sort_order: 10,
  },
  {
    id: 0,
    info_label: "Malbazar Railway Station",
    info_value: "18 km",
    info_icon: "train",
    sort_order: 20,
  },
  {
    id: 0,
    info_label: "Bagdogra Airport",
    info_value: "70 km",
    info_icon: "plane",
    sort_order: 30,
  },
];

type ApiPayload = {
  settings?: FooterSettings | null;
  social?: FooterSocialLink[];
  location_info?: FooterLocationInfo[];
};

export function useSiteFooter(): SiteFooterData {
  const [data, setData] = useState<SiteFooterData>({
    settings: DEFAULT_SETTINGS,
    social: DEFAULT_SOCIAL,
    location_info: DEFAULT_LOCATION_INFO,
  });
  const abortRef = useRef<AbortController | null>(null);

  const refetch = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const base = getApiBaseUrl();

    fetch(
      withCmsCacheBust(`${base}/site-footer`),
      cmsFetchInit(controller.signal),
    )
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((body: { data?: ApiPayload }) => {
        if (controller.signal.aborted) return;
        const payload = body.data;
        if (!payload) return;

        const settings = payload.settings ?? DEFAULT_SETTINGS;
        setData({
          settings: {
            ...settings,
            maps_link: PACIANO_GOOGLE_MAPS_PLACE_URL,
          },
          social:
            payload.social && payload.social.length > 0
              ? payload.social
              : DEFAULT_SOCIAL,
          location_info:
            payload.location_info && payload.location_info.length > 0
              ? payload.location_info
              : DEFAULT_LOCATION_INFO,
        });
      })
      .catch(() => {
        /* keep previous */
      });
  }, []);

  useEffect(() => {
    refetch();
    return () => abortRef.current?.abort();
  }, [refetch]);

  useCmsAutoRefresh(refetch);

  return data;
}