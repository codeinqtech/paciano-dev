import { aboutPageDesignDefaults } from "@/config/designDefaults/aboutDesignDefaults";
import { pickCmsText, pickCmsUrl } from "@/lib/cmsFallback";
import type {
  AboutContentBlock,
  AboutPageContent,
  AboutValueItem,
} from "@/hooks/useAboutPageContent";

function mergeBlock(
  key: string,
  cms: AboutContentBlock | undefined,
  fallback: AboutContentBlock,
): AboutContentBlock {
  const row = cms ?? fallback;
  return {
    section_key: key,
    eyebrow: pickCmsText(row.eyebrow, fallback.eyebrow ?? ""),
    heading_line_1: pickCmsText(
      row.heading_line_1,
      fallback.heading_line_1 ?? "",
    ),
    heading_line_2: row.heading_line_2 ?? fallback.heading_line_2,
    heading_accent: pickCmsText(
      row.heading_accent,
      fallback.heading_accent ?? "",
    ),
    body_text: pickCmsText(row.body_text, fallback.body_text ?? ""),
    image_url: pickCmsUrl(row.image_url, fallback.image_url ?? ""),
  };
}

export function mergeAboutPageContent(
  cms: AboutPageContent | null,
): AboutPageContent {
  const d = aboutPageDesignDefaults;
  if (!cms) {
    return d;
  }

  const blocks: Record<string, AboutContentBlock> = { ...d.blocks };
  for (const key of Object.keys(d.blocks)) {
    blocks[key] = mergeBlock(
      key,
      cms.blocks?.[key],
      d.blocks[key]!,
    );
  }
  for (const key of Object.keys(cms.blocks ?? {})) {
    if (blocks[key]) {
      continue;
    }
    const row = cms.blocks[key];
    if (row) {
      blocks[key] = row;
    }
  }

  const values: AboutValueItem[] = cms.values?.length
    ? cms.values
    : d.values;

  return {
    intro: cms.intro ?? d.intro,
    experiences: cms.experiences ?? d.experiences,
    blocks,
    values,
  };
}