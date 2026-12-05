import {
  diningDesignDefaults,
  diningSpaceImageForSlug,
} from "@/config/designDefaults/diningDesignDefaults";
import { pickCmsText, pickCmsUrl } from "@/lib/cmsFallback";
import type {
  DiningContentCms,
  DiningHighlightCms,
  DiningPageCms,
  DiningSpaceCms,
} from "@/hooks/useDiningPageContent";

function mergePage(
  cms: DiningPageCms | undefined,
  defaults: DiningPageCms,
): DiningPageCms {
  const row = cms ?? defaults;
  return {
    hero_eyebrow: pickCmsText(row.hero_eyebrow, defaults.hero_eyebrow!),
    hero_title_main: pickCmsText(row.hero_title_main, defaults.hero_title_main!),
    hero_title_accent: pickCmsText(
      row.hero_title_accent,
      defaults.hero_title_accent!,
    ),
    hero_description: pickCmsText(row.hero_description, defaults.hero_description!),
    hero_banner_url: pickCmsUrl(row.hero_banner_url, defaults.hero_banner_url!),
    flavours_eyebrow: pickCmsText(
      row.flavours_eyebrow,
      defaults.flavours_eyebrow!,
    ),
    flavours_title_main: pickCmsText(
      row.flavours_title_main,
      defaults.flavours_title_main!,
    ),
    flavours_title_accent: pickCmsText(
      row.flavours_title_accent,
      defaults.flavours_title_accent!,
    ),
    flavours_description: pickCmsText(
      row.flavours_description,
      defaults.flavours_description!,
    ),
    spaces_heading: pickCmsText(row.spaces_heading, defaults.spaces_heading!),
    spaces_subtitle: pickCmsText(
      row.spaces_subtitle,
      defaults.spaces_subtitle!,
    ),
  };
}

function mergeHighlights(
  cms: DiningHighlightCms[] | undefined,
  defaults: DiningHighlightCms[],
): DiningHighlightCms[] {
  if (cms?.length) return cms;
  return defaults;
}

function mergeSpaces(
  cms: DiningSpaceCms[] | undefined,
  defaults: DiningSpaceCms[],
): DiningSpaceCms[] {
  if (!cms?.length) return defaults;

  const defaultsBySlug = Object.fromEntries(
    defaults.map((s) => [s.slug, s]),
  ) as Record<string, DiningSpaceCms>;

  return cms.map((space, index) => {
    const fallback =
      defaultsBySlug[space.slug] ?? defaults[index] ?? defaults[0]!;
    const imageFallback =
      diningSpaceImageForSlug(space.slug) ?? fallback.image_url;

    return {
      ...space,
      title: pickCmsText(space.title, fallback.title),
      short_description: pickCmsText(
        space.short_description,
        fallback.short_description ?? "",
      ),
      description: pickCmsText(space.description, fallback.description ?? ""),
      image_url: pickCmsUrl(space.image_url, imageFallback ?? ""),
      features:
        space.features?.length && space.features.some((f) => f.label?.trim())
          ? space.features
          : fallback.features,
    };
  });
}

export function mergeDiningContent(cms: DiningContentCms | null): DiningContentCms {
  const d = diningDesignDefaults;
  if (!cms) return d;

  return {
    page: mergePage(cms.page, d.page),
    highlights: mergeHighlights(cms.highlights, d.highlights),
    spaces: mergeSpaces(cms.spaces, d.spaces),
  };
}