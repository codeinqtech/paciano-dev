import { corporateEventConfig } from "@/config/corporateEventConfig";
import { weddingEventConfig } from "@/config/weddingEventConfig";
import type { EventsContentCms } from "@/hooks/useEventsContent";
import { pickCmsString } from "@/lib/cmsResolve";
import { toAppPath } from "@/lib/appBase";

type CategoryPageConfig = {
  hero: {
    eventType: string;
    titleLine1: string;
    titleLine2: string;
    description: string;
    image: string;
    ctaText: string;
    ctaHref: string;
  };
  advantage: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    description: string;
    features: { title: string; description: string; icon: string }[];
    images: { src: string; alt: string }[];
  };
  venues: {
    eyebrow: string;
    title1: string;
    title2: string;
    description: string;
    items: {
      title: string;
      description: string;
      image: string;
      capacity: string;
      setup: string;
    }[];
  };
};

function fromStaticConfig(
  config: typeof weddingEventConfig,
): CategoryPageConfig {
  return {
    hero: {
      eventType: config.hero.eventType,
      titleLine1: config.hero.titleLine1,
      titleLine2: config.hero.titleLine2,
      description: config.hero.description,
      image: String(config.hero.image),
      ctaText: config.hero.ctaText,
      ctaHref: toAppPath(config.hero.ctaHref),
    },
    advantage: {
      eyebrow: config.advantage.eyebrow,
      titleLine1: config.advantage.titleLine1,
      titleLine2: config.advantage.titleLine2,
      description: config.advantage.description,
      features: config.advantage.features.map((f) => ({
        title: f.title,
        description: f.description,
        icon: f.icon,
      })),
      images: config.advantage.images.map((img) => ({
        src: String(img.src),
        alt: img.alt,
      })),
    },
    venues: {
      eyebrow: config.venues.eyebrow,
      title1: config.venues.title1,
      title2: config.venues.title2,
      description: config.venues.description,
      items: config.venues.items.map((item) => ({
        title: item.title,
        description: item.description,
        image: String(item.image),
        capacity: item.capacity,
        setup: item.setup,
      })),
    },
  };
}

export function buildEventCategoryPageConfig(
  isWedding: boolean,
  cms: EventsContentCms | null,
): CategoryPageConfig {
  const staticConfig = fromStaticConfig(
    isWedding ? weddingEventConfig : corporateEventConfig,
  );

  if (!cms) {
    return staticConfig;
  }

  const key = isWedding ? "wedding" : "corporate";
  const cat = cms.categories?.[key];
  if (!cat) {
    return staticConfig;
  }

  const hero = cat.page.hero;
  const adv = cat.page.advantage;
  const venues = cat.page.venues;

  const cmsFeatures = cat.experience_items.map((item) => ({
    title: item.title,
    description: (item.description?.trim() || item.title) ?? "",
    icon: item.icon_key ?? "sparkles",
  }));

  const cmsImages = (cat.advantage_images ?? [])
    .filter((item) => item.image_url)
    .map((item) => ({
      src: item.image_url as string,
      alt: item.title ?? "",
    }));

  const cmsVenues = cat.venue_items
    .filter((item) => item.image_url)
    .map((item) => ({
      title: item.title,
      description: item.description ?? "",
      image: item.image_url as string,
      capacity: item.capacity ?? "",
      setup: item.setup ?? "",
    }));

  return {
    hero: {
      eventType: pickCmsString(hero.event_type, staticConfig.hero.eventType),
      titleLine1: pickCmsString(hero.title_line1, staticConfig.hero.titleLine1),
      titleLine2: pickCmsString(hero.title_line2, staticConfig.hero.titleLine2),
      description: pickCmsString(
        hero.description,
        staticConfig.hero.description,
      ),
      image: hero.image_url?.trim() || staticConfig.hero.image,
      ctaText: pickCmsString(hero.cta_text, staticConfig.hero.ctaText),
      ctaHref: hero.cta_href?.trim()
        ? toAppPath(hero.cta_href)
        : staticConfig.hero.ctaHref,
    },
    advantage: {
      eyebrow: pickCmsString(adv.eyebrow, staticConfig.advantage.eyebrow),
      titleLine1: pickCmsString(
        adv.title_line1,
        staticConfig.advantage.titleLine1,
      ),
      titleLine2: pickCmsString(
        adv.title_line2,
        staticConfig.advantage.titleLine2,
      ),
      description: pickCmsString(
        adv.description,
        staticConfig.advantage.description,
      ),
      features: cmsFeatures.length
        ? cmsFeatures
        : staticConfig.advantage.features,
      images: cmsImages.length ? cmsImages : staticConfig.advantage.images,
    },
    venues: {
      eyebrow: pickCmsString(venues.eyebrow, staticConfig.venues.eyebrow),
      title1: pickCmsString(venues.title1, staticConfig.venues.title1),
      title2: pickCmsString(venues.title2, staticConfig.venues.title2),
      description: pickCmsString(
        venues.description,
        staticConfig.venues.description,
      ),
      items: cmsVenues.length ? cmsVenues : staticConfig.venues.items,
    },
  };
}