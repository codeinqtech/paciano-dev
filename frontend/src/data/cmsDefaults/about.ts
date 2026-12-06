import type {
  AboutContentBlock,
  AboutPageContent,
} from "@/hooks/useAboutPageContent";
import { cmsArray, mergeStringRecord } from "@/lib/cmsResolve";
import aboutBanner from "@/images/about/about-banner.png";

const DEFAULT_HERO_BLOCK: AboutContentBlock = {
  section_key: "hero",
  eyebrow: "THE SOUL OF PACIANO",
  heading_line_1: "Where Nature Whispers,",
  heading_line_2: null,
  heading_accent: "Luxury Lingers.",
  body_text:
    "An intimate escape where refined comfort, natural beauty, and thoughtful hospitality come together in perfect harmony.",
  image_url: aboutBanner,
};

export const DEFAULT_ABOUT_PAGE: AboutPageContent = {
  intro: null,
  experiences: null,
  blocks: {
    hero: DEFAULT_HERO_BLOCK,
  },
  values: [],
};

function mergeAboutBlock(
  fallback: AboutContentBlock,
  cms: AboutContentBlock,
): AboutContentBlock {
  const merged = mergeStringRecord(fallback, cms);
  const image =
    typeof cms.image_url === "string" && cms.image_url.trim()
      ? cms.image_url.trim()
      : fallback.image_url;

  return {
    ...merged,
    section_key: cms.section_key || fallback.section_key,
    image_url: image,
  };
}

export function mergeAboutPageContent(
  cms: {
    intro: Record<string, unknown> | null;
    experiences: AboutPageContent["experiences"];
    blocks: Record<string, AboutContentBlock>;
    values: AboutPageContent["values"];
  } | null,
  normalizeIntro: (
    raw: Record<string, unknown> | null,
  ) => AboutPageContent["intro"],
): AboutPageContent {
  if (!cms) {
    return DEFAULT_ABOUT_PAGE;
  }

  const blocks = { ...DEFAULT_ABOUT_PAGE.blocks };
  for (const [key, block] of Object.entries(cms.blocks ?? {})) {
    if (!block) continue;
    const fallback = blocks[key] ?? DEFAULT_HERO_BLOCK;
    blocks[key] = mergeAboutBlock(fallback, block);
  }

  return {
    intro: cms.intro ? normalizeIntro(cms.intro) : DEFAULT_ABOUT_PAGE.intro,
    experiences: cms.experiences?.items?.length
      ? cms.experiences
      : DEFAULT_ABOUT_PAGE.experiences,
    blocks,
    values: cmsArray(cms.values, DEFAULT_ABOUT_PAGE.values),
  };
}