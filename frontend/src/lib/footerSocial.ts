import type { FooterSocialLink } from "@/hooks/useSiteFooter";

export const FOOTER_DEFAULT_SOCIAL: FooterSocialLink[] = [
  {
    id: 1,
    platform: "instagram",
    url: "https://www.instagram.com/paciano.in/",
    sort_order: 10,
  },
  {
    id: 2,
    platform: "facebook",
    url: "https://www.facebook.com/pacianoresortindia",
    sort_order: 20,
  },
  {
    id: 3,
    platform: "youtube",
    url: "https://www.youtube.com/@pacianoresort",
    sort_order: 30,
  },
  {
    id: 4,
    platform: "linkedin",
    url: "https://www.linkedin.com/company/paciano",
    sort_order: 40,
  },
];

/** One icon per platform — first wins (lowest sort_order, then id). */
export function dedupeFooterSocialLinks(
  links: FooterSocialLink[],
): FooterSocialLink[] {
  const sorted = [...links].sort(
    (a, b) =>
      (a.sort_order ?? 0) - (b.sort_order ?? 0) ||
      (a.id ?? 0) - (b.id ?? 0),
  );

  const seen = new Set<string>();
  const unique: FooterSocialLink[] = [];

  for (const link of sorted) {
    const platform = link.platform?.toLowerCase().trim() ?? "";
    const url = link.url?.trim() ?? "";
    if (!platform || !url || seen.has(platform)) {
      continue;
    }
    seen.add(platform);
    unique.push({ ...link, platform, url });
  }

  return unique;
}

/**
 * DB social when present; otherwise built-in defaults.
 * Never mixes both lists.
 */
export function resolveFooterSocialLinks(
  fromApi: FooterSocialLink[] | null | undefined,
): FooterSocialLink[] {
  const api = dedupeFooterSocialLinks(fromApi ?? []);
  if (api.length > 0) {
    return api;
  }
  return dedupeFooterSocialLinks(FOOTER_DEFAULT_SOCIAL);
}