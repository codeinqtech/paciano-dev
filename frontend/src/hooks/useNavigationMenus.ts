import { useCallback, useEffect, useRef, useState } from "react";
import { getApiBaseUrl } from "@/lib/apiBase";
import {
  cmsFetchInit,
  useCmsAutoRefresh,
  withCmsCacheBust,
} from "@/lib/cmsAutoRefresh";
import { resolveNavUrl } from "@/lib/resolveNavUrl";
import { homeHref, toAppPath } from "@/lib/appBase";

export type NavLinkItem = {
  id: number;
  label: string;
  href: string;
  openInNewTab: boolean;
  children?: NavLinkItem[];
};

const FALLBACK: NavLinkItem[] = [
  { id: 0, label: "Stay", href: toAppPath("/stay"), openInNewTab: false },
  {
    id: 0,
    label: "Dining",
    href: homeHref("#dining"),
    openInNewTab: false,
  },
  {
    id: 1,
    label: "Events",
    href: toAppPath("/events"),
    openInNewTab: false,
    children: [
      {
        id: 0,
        label: "Corporate Events",
        href: toAppPath("/events/corporate-events"),
        openInNewTab: false,
      },
      {
        id: 0,
        label: "Weddings",
        href: toAppPath("/events/weddings"),
        openInNewTab: false,
      },
    ],
  },
  { id: 0, label: "About Us", href: homeHref("/about"), openInNewTab: false },
  { id: 0, label: "Contact", href: toAppPath("/contact"), openInNewTab: false },
];

type ApiRow = {
  id: number;
  label: string;
  url: string;
  open_in_new_tab?: boolean;
  children?: ApiRow[];
};

function mapRow(row: ApiRow): NavLinkItem {
  const item: NavLinkItem = {
    id: row.id,
    label: row.label,
    href: resolveNavUrl(row.url),
    openInNewTab: Boolean(row.open_in_new_tab),
  };
  if (row.children?.length) {
    item.children = row.children.map(mapRow);
  }
  return item;
}

export function useNavigationMenus(): NavLinkItem[] {
  const [links, setLinks] = useState<NavLinkItem[]>(FALLBACK);
  const abortRef = useRef<AbortController | null>(null);

  const refetch = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const base = getApiBaseUrl();

    fetch(
      withCmsCacheBust(`${base}/navigation-menus`),
      cmsFetchInit(controller.signal),
    )
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((body: { data?: ApiRow[] }) => {
        if (controller.signal.aborted) return;
        const rows = body.data ?? [];
        if (rows.length === 0) return;
        setLinks(rows.map(mapRow));
      })
      .catch(() => {
        /* keep fallback */
      });
  }, []);

  useEffect(() => {
    refetch();
    return () => abortRef.current?.abort();
  }, [refetch]);

  useCmsAutoRefresh(refetch);

  return links;
}