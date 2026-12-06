import type { EventsContentCms } from "@/hooks/useEventsContent";
import { cmsArray, mergeStringRecord } from "@/lib/cmsResolve";

export const DEFAULT_EVENTS_CONTENT: EventsContentCms = {
  landing: {
    hero_kicker: "Events at Paciano",
    hero_title_main: "Celebrate In",
    hero_title_accent: "Nature's Embrace.",
    hero_description:
      "From elegant corporate gatherings to intimate celebrations and destination weddings, Paciano offers a naturally inspiring setting where meaningful moments unfold.",
    hero_banner_url: null,
  },
  type_previews: [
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
  ],
  advantage_slides: [
    {
      id: 1,
      title: "Nature's Embrace",
      description: "Celebrations surrounded by nature.",
      image_url: null,
      sort_order: 10,
    },
    {
      id: 2,
      title: "Inspired Gatherings",
      description: "Spaces designed for meaningful connections.",
      image_url: null,
      sort_order: 20,
    },
    {
      id: 3,
      title: "Dining Experiences",
      description: "Thoughtfully curated culinary moments.",
      image_url: null,
      sort_order: 30,
    },
    {
      id: 4,
      title: "Beautiful Celebrations",
      description: "A memorable setting for your special day.",
      image_url: null,
      sort_order: 40,
    },
  ],
  categories: {
    corporate: {
      page: {
        slug: "corporate",
        hero: {
          event_type: "Corporate Gatherings",
          title_line1: "Where Ideas Meet",
          title_line2: "Inspiring Spaces",
          description:
            "Bring people together in a setting where fresh ideas flourish.",
          image_url: null,
          cta_text: "Enquire Now",
          cta_href: "/contact",
        },
        advantage: {
          eyebrow: "THE PACIANO EXPERIENCE",
          title_line1: "Inspired by Nature",
          title_line2: "Designed for Connection",
          description:
            "A natural setting, attentive hospitality and thoughtfully curated experiences come together to make every corporate gathering exceptional.",
        },
        venues: {
          eyebrow: "OUR VENUES",
          title1: "The Perfect Setting",
          title2: "For Every Gathering",
          description:
            "Discover versatile settings designed to host everything from intimate meetings to larger corporate gatherings.",
        },
      },
      experience_items: [],
      advantage_images: [],
      venue_items: [],
      landing_preview_image_url: null,
    },
    wedding: {
      page: {
        slug: "wedding",
        hero: {
          event_type: "Weddings & Celebrations",
          title_line1: "Beautiful Moments,",
          title_line2: "Timeless Celebrations",
          description:
            "Celebrate love and togetherness in a setting touched by nature and timeless charm.",
          image_url: null,
          cta_text: "Plan Your Wedding",
          cta_href: "/contact",
        },
        advantage: {
          eyebrow: "THE PACIANO EXPERIENCE",
          title_line1: "Love, Laughter &",
          title_line2: "Lasting Memories",
          description:
            "A naturally beautiful setting, warm hospitality and thoughtful details create the perfect backdrop for your special celebration.",
        },
        venues: {
          eyebrow: "CELEBRATION SPACES",
          title1: "A Setting For",
          title2: "Your Forever",
          description:
            "Find the perfect setting for every chapter of your wedding celebration.",
        },
      },
      experience_items: [],
      advantage_images: [],
      venue_items: [],
      landing_preview_image_url: null,
    },
  },
};

export function mergeEventsContent(
  cms: EventsContentCms | null | undefined,
): EventsContentCms {
  if (!cms) {
    return DEFAULT_EVENTS_CONTENT;
  }

  return {
    landing: mergeStringRecord(DEFAULT_EVENTS_CONTENT.landing, cms.landing),
    type_previews: cmsArray(
      cms.type_previews,
      DEFAULT_EVENTS_CONTENT.type_previews,
    ),
    advantage_slides: cmsArray(
      cms.advantage_slides,
      DEFAULT_EVENTS_CONTENT.advantage_slides,
    ),
    categories: {
      corporate: mergeEventsCategory(
        DEFAULT_EVENTS_CONTENT.categories.corporate,
        cms.categories?.corporate,
      ),
      wedding: mergeEventsCategory(
        DEFAULT_EVENTS_CONTENT.categories.wedding,
        cms.categories?.wedding,
      ),
    },
  };
}

function mergeEventsCategory(
  defaults: EventsContentCms["categories"]["corporate"],
  cms: EventsContentCms["categories"]["corporate"] | null | undefined,
) {
  if (!cms) {
    return defaults;
  }

  return {
    page: {
      slug: cms.page?.slug || defaults.page.slug,
      hero: mergeStringRecord(defaults.page.hero, cms.page?.hero),
      advantage: mergeStringRecord(
        defaults.page.advantage,
        cms.page?.advantage,
      ),
      venues: mergeStringRecord(defaults.page.venues, cms.page?.venues),
    },
    experience_items: cmsArray(
      cms.experience_items,
      defaults.experience_items,
    ),
    advantage_images: cmsArray(
      cms.advantage_images,
      defaults.advantage_images,
    ),
    venue_items: cmsArray(cms.venue_items, defaults.venue_items),
    landing_preview_image_url:
      cms.landing_preview_image_url?.trim() ||
      defaults.landing_preview_image_url,
  };
}