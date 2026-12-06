import { galleryDesignDefaults } from "@/config/designDefaults/galleryDesignDefaults";
import { pickCmsText, pickCmsUrl } from "@/lib/cmsFallback";
import type { GalleryContentCms } from "@/hooks/useGalleryContent";

export function mergeGalleryContent(
  cms: GalleryContentCms | null,
): GalleryContentCms {
  const d = galleryDesignDefaults;
  if (!cms) {
    return d;
  }

  const page = cms.page ?? d.page;

  return {
    page: {
      hero_eyebrow: pickCmsText(page.hero_eyebrow, d.page.hero_eyebrow!),
      hero_title: pickCmsText(page.hero_title, d.page.hero_title!),
      hero_subtitle: pickCmsText(page.hero_subtitle, d.page.hero_subtitle!),
      hero_banner_url: pickCmsUrl(page.hero_banner_url, d.page.hero_banner_url!),
      moments_eyebrow: pickCmsText(
        page.moments_eyebrow,
        d.page.moments_eyebrow!,
      ),
      all_moments_label: pickCmsText(
        page.all_moments_label,
        d.page.all_moments_label!,
      ),
      closing_image_url: pickCmsUrl(
        page.closing_image_url,
        d.page.closing_image_url!,
      ),
      closing_line_primary: pickCmsText(
        page.closing_line_primary,
        d.page.closing_line_primary!,
      ),
      closing_line_accent: pickCmsText(
        page.closing_line_accent,
        d.page.closing_line_accent!,
      ),
    },
    categories: cms.categories?.length ? cms.categories : d.categories,
    items: cms.items?.length ? cms.items : d.items,
  };
}