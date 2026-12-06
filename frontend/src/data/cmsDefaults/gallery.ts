import type { GalleryContentCms } from "@/hooks/useGalleryContent";
import { cmsArray, mergeStringRecord } from "@/lib/cmsResolve";

import galleryBanner from "@/images/gallery/gallery-banner.png";

export const DEFAULT_GALLERY_CONTENT: GalleryContentCms = {
  page: {
    hero_eyebrow: "Gallery",
    hero_title: "Moments at Paciano",
    hero_subtitle:
      "A glimpse into the experiences, landscapes and memories that define life at Paciano.",
    hero_banner_url: galleryBanner,
    moments_eyebrow: "Explore Our Moments",
    all_moments_label: "All Moments",
    closing_image_url: null,
    closing_line_primary: "Every moment at Paciano",
    closing_line_accent: "tells a story.",
  },
  categories: [],
  items: [],
};

export function mergeGalleryContent(
  cms: GalleryContentCms | null | undefined,
): GalleryContentCms {
  if (!cms) {
    return DEFAULT_GALLERY_CONTENT;
  }

  return {
    page: mergeStringRecord(DEFAULT_GALLERY_CONTENT.page, cms.page),
    categories: cmsArray(cms.categories, DEFAULT_GALLERY_CONTENT.categories),
    items: cmsArray(cms.items, DEFAULT_GALLERY_CONTENT.items),
  };
}