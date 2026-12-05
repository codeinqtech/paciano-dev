import {
  corporateCategoryDesignDefaults,
  weddingCategoryDesignDefaults,
  type EventCategoryDesignConfig,
} from "@/config/designDefaults/eventsCategoryDesignDefaults";
import {
  eventsAdvantageSlideDesignDefaults,
  eventsLandingDesignDefaults,
  eventsLandingPreviewImages,
  eventsTypePreviewDesignDefaults,
} from "@/config/designDefaults/eventsLandingDesignDefaults";
import { pickCmsText, pickCmsUrl } from "@/lib/cmsFallback";
import type {
  EventsAdvantageImageCms,
  EventsCategoryCms,
  EventsContentCms,
  EventsExperienceItemCms,
  EventsLandingCms,
  EventsTypePreviewCms,
  EventsVenueItemCms,
} from "@/hooks/useEventsContent";

function mergeLanding(
  cms: EventsLandingCms | undefined,
): EventsLandingCms {
  const d = eventsLandingDesignDefaults;
  const row = cms ?? d;
  return {
    hero_kicker: pickCmsText(row.hero_kicker, d.hero_kicker!),
    hero_title_main: pickCmsText(row.hero_title_main, d.hero_title_main!),
    hero_title_accent: pickCmsText(row.hero_title_accent, d.hero_title_accent!),
    hero_description: pickCmsText(row.hero_description, d.hero_description!),
    hero_banner_url: pickCmsUrl(row.hero_banner_url, d.hero_banner_url!),
  };
}

function mergeTypePreview(
  slug: string,
  previews: EventsTypePreviewCms[] | undefined,
): EventsTypePreviewCms {
  const fallback =
    eventsTypePreviewDesignDefaults.find((p) => p.slug === slug) ??
    eventsTypePreviewDesignDefaults[0]!;
  const row = previews?.find((p) => p.slug === slug);
  return {
    slug,
    eyebrow: pickCmsText(row?.eyebrow, fallback.eyebrow ?? ""),
    title_main: pickCmsText(row?.title_main, fallback.title_main ?? ""),
    title_accent: pickCmsText(row?.title_accent, fallback.title_accent ?? ""),
    description: pickCmsText(row?.description, fallback.description ?? ""),
  };
}

function designExperienceItems(
  slug: string,
  design: EventCategoryDesignConfig,
): EventsExperienceItemCms[] {
  return design.advantage.features.map((f, index) => ({
    id: -(index + 1),
    category_slug: slug,
    title: f.title,
    description: f.description,
    icon_key: f.icon,
    image_url: null,
    show_on_landing: index === 0,
    sort_order: (index + 1) * 10,
    is_active: true,
  }));
}

function designAdvantageImages(
  slug: string,
  design: EventCategoryDesignConfig,
): EventsAdvantageImageCms[] {
  return design.advantage.images.map((img, index) => ({
    id: -(index + 1),
    category_slug: slug,
    title: img.alt,
    image_url: img.src,
    show_on_landing: false,
    sort_order: (index + 1) * 10,
  }));
}

function designVenueItems(
  slug: string,
  design: EventCategoryDesignConfig,
): EventsVenueItemCms[] {
  return design.venues.items.map((v, index) => ({
    id: -(index + 1),
    category_slug: slug,
    title: v.title,
    description: v.description,
    image_url: v.image,
    capacity: v.capacity,
    setup: v.setup,
    sort_order: (index + 1) * 10,
  }));
}

function mergeCategory(
  slug: "corporate" | "wedding",
  cms: EventsCategoryCms | undefined,
  design: EventCategoryDesignConfig,
): EventsCategoryCms {
  const page = cms?.page;
  const hero = page?.hero;
  const adv = page?.advantage;
  const venues = page?.venues;

  const experienceItems = cms?.experience_items?.length
    ? cms.experience_items
    : designExperienceItems(slug, design);

  const advantageImages = cms?.advantage_images?.length
    ? cms.advantage_images.map((img, index) => {
        const fallback =
          design.advantage.images[index] ?? design.advantage.images[0]!;
        return {
          ...img,
          image_url: pickCmsUrl(img.image_url, fallback.src),
          title: pickCmsText(img.title, fallback.alt),
        };
      })
    : designAdvantageImages(slug, design);

  const venueItems = cms?.venue_items?.length
    ? cms.venue_items.map((v, index) => {
        const fallback =
          design.venues.items[index] ?? design.venues.items[0]!;
        return {
          ...v,
          title: pickCmsText(v.title, fallback.title),
          description: pickCmsText(v.description, fallback.description),
          image_url: pickCmsUrl(
            v.image_url,
            fallback.image,
          ),
          capacity: pickCmsText(v.capacity, fallback.capacity),
          setup: pickCmsText(v.setup, fallback.setup),
        };
      })
    : designVenueItems(slug, design);

  const previewFallback =
    slug === "wedding"
      ? eventsLandingPreviewImages.wedding
      : eventsLandingPreviewImages.corporate;

  return {
    page: {
      slug,
      hero: {
        event_type: pickCmsText(hero?.event_type, design.hero.eventType),
        title_line1: pickCmsText(hero?.title_line1, design.hero.titleLine1),
        title_line2: pickCmsText(hero?.title_line2, design.hero.titleLine2),
        description: pickCmsText(hero?.description, design.hero.description),
        image_url: pickCmsUrl(hero?.image_url, design.hero.image),
        cta_text: null,
        cta_href: null,
      },
      advantage: {
        eyebrow: pickCmsText(adv?.eyebrow, design.advantage.eyebrow),
        title_line1: pickCmsText(
          adv?.title_line1,
          design.advantage.titleLine1,
        ),
        title_line2: pickCmsText(
          adv?.title_line2,
          design.advantage.titleLine2,
        ),
        description: pickCmsText(
          adv?.description,
          design.advantage.description,
        ),
      },
      venues: {
        eyebrow: pickCmsText(venues?.eyebrow, design.venues.eyebrow),
        title1: pickCmsText(venues?.title1, design.venues.title1),
        title2: pickCmsText(venues?.title2, design.venues.title2),
        description: pickCmsText(venues?.description, design.venues.description),
      },
    },
    experience_items: experienceItems,
    advantage_images: advantageImages,
    venue_items: venueItems,
    landing_preview_image_url: pickCmsUrl(
      cms?.landing_preview_image_url,
      previewFallback,
    ),
  };
}

/**
 * Fill missing Events CMS fields from the PACIANO design when the API returns
 * null, partial rows, or empty sections.
 */
export function mergeEventsContent(
  cms: EventsContentCms | null,
): EventsContentCms {
  const previews = cms?.type_previews;
  const slides = cms?.advantage_slides?.filter((s) => s.image_url?.trim());
  const advantageSlides =
    slides?.length ? cms!.advantage_slides : eventsAdvantageSlideDesignDefaults;

  return {
    landing: mergeLanding(cms?.landing),
    type_previews: [
      mergeTypePreview("corporate", previews),
      mergeTypePreview("wedding", previews),
    ],
    advantage_slides: advantageSlides,
    categories: {
      corporate: mergeCategory(
        "corporate",
        cms?.categories?.corporate,
        corporateCategoryDesignDefaults,
      ),
      wedding: mergeCategory(
        "wedding",
        cms?.categories?.wedding,
        weddingCategoryDesignDefaults,
      ),
    },
  };
}