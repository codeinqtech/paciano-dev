import eventBanner from "@/images/events/eventBanner.png";
import carouselWedding from "@/images/events/wedding.png";
import carouselCorporate from "@/images/events/corporate.jpg";
import carouselDech from "@/images/events/dech-wedding.png";
import corporatePreview from "@/images/events/corporate.jpg";
import weddingPreview from "@/images/events/wedding.png";
import type {
  EventsAdvantageSlideCms,
  EventsLandingCms,
  EventsTypePreviewCms,
} from "@/hooks/useEventsContent";

/** Main `/events` hero — from PACIANO `EventsHero.tsx`. */
export const eventsLandingDesignDefaults: EventsLandingCms = {
  hero_kicker: "Events at Paciano",
  hero_title_main: "Celebrate In",
  hero_title_accent: "Nature's Embrace.",
  hero_description:
    "From elegant corporate gatherings to intimate celebrations and grand weddings, Paciano offers an enchanting setting for every occasion. Surrounded by breathtaking mountain views and lush landscapes, experience thoughtfully curated spaces, seamless hospitality, and memorable moments woven into nature.",
  hero_banner_url: eventBanner,
};

export const eventsTypePreviewDesignDefaults: EventsTypePreviewCms[] = [
  {
    slug: "corporate",
    eyebrow: "Corporate Events",
    title_main: "Inspiring Gatherings",
    title_accent: "for Lasting Impact",
    description:
      "Host corporate retreats, strategy meetings and team celebrations in a serene, nature-rich setting designed for focus, connection and growth.",
  },
  {
    slug: "wedding",
    eyebrow: "Weddings",
    title_main: "A Naturally Enchanting",
    title_accent: "Wedding Destination",
    description:
      "Celebrate your love amidst breathtaking mountain views, lush greenery and the warm, personalized hospitality of Paciano.",
  },
];

/** Carousel on `/events` — from PACIANO `EventsCarousel.tsx`. */
export const eventsAdvantageSlideDesignDefaults: EventsAdvantageSlideCms[] = [
  {
    id: -1,
    title: "Nature's Embrace",
    description: "Celebrations surrounded by nature.",
    image_url: eventBanner,
    sort_order: 10,
  },
  {
    id: -2,
    title: "Inspired Gatherings",
    description: "Spaces designed for meaningful connections.",
    image_url: carouselCorporate,
    sort_order: 20,
  },
  {
    id: -3,
    title: "Dining Experiences",
    description: "Thoughtfully curated culinary moments.",
    image_url: carouselDech,
    sort_order: 30,
  },
  {
    id: -4,
    title: "Beautiful Celebrations",
    description: "A memorable setting for your special day.",
    image_url: carouselWedding,
    sort_order: 40,
  },
];

export const eventsLandingPreviewImages = {
  corporate: corporatePreview,
  wedding: weddingPreview,
} as const;