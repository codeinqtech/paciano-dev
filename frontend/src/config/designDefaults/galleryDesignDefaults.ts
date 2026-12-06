import galleryBanner from "@/images/gallery/gallery-banner.png";
import closingLandscape from "@/images/gallery/moments-closing.png";
import type { GalleryContentCms } from "@/hooks/useGalleryContent";

export const galleryDesignDefaults: GalleryContentCms = {
  page: {
    hero_eyebrow: "Gallery",
    hero_title: "Moments at Paciano",
    hero_subtitle: "A Visual Journey of Stays, Celebrations and Experiences.",
    hero_banner_url: galleryBanner,
    moments_eyebrow: "Captured Moments",
    all_moments_label: "All Moments",
    closing_image_url: closingLandscape,
    closing_line_primary: "Carry the feeling",
    closing_line_accent: "of Paciano with you.",
  },
  categories: [],
  items: [],
};