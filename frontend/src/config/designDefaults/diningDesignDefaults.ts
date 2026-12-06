import diningBanner from "@/images/dining/dining-banner.png";
import deckImage from "@/images/dining/deck.png";
import diningAreaImage from "@/images/dining/dining-area.png";
import lawnImage from "@/images/dining/lawn.png";
import barImage from "@/images/dining/bar.png";
import type { DiningContentCms } from "@/hooks/useDiningPageContent";

/** Static `/dining` content from PACIANO design + `DiningPageContentSeeder` copy. */
export const diningDesignDefaults: DiningContentCms = {
  page: {
    hero_eyebrow: "Dining at Paciano",
    hero_title_main: "A Culinary Journey",
    hero_title_accent: "In Nature's Embrace.",
    hero_description:
      "Where exquisite flavours meet the timeless beauty of nature, every meal becomes an unforgettable experience. Savour thoughtfully crafted dishes, heartfelt hospitality and breathtaking riverside views in a setting where every moment feels magical.",
    hero_banner_url: diningBanner,
    flavours_eyebrow: "Flavours That Linger",
    flavours_title_main: "The Art of Fine Dining",
    flavours_title_accent: "In Nature's Embrace",
    flavours_description:
      "A taste of the region, a touch of global favourites, and the calm of nature all around.",
    spaces_heading: "Our Dining Spaces",
    spaces_subtitle:
      "Distinct settings, each with its own charm — from open-air decks to vibrant bars.",
  },
  highlights: [
    {
      id: -1,
      title: "Curated Menu",
      description: "A thoughtful selection of local and global flavours",
      icon_key: "concierge-bell",
      sort_order: 10,
    },
    {
      id: -2,
      title: "Fresh & Local",
      description: "Fresh ingredients, locally sourced with care and purpose.",
      icon_key: "leaf",
      sort_order: 20,
    },
    {
      id: -3,
      title: "Scenic Ambience",
      description:
        "Surrounded by lush greenery and breathtaking natural views.",
      icon_key: "mountain",
      sort_order: 30,
    },
    {
      id: -4,
      title: "Warm Hospitality",
      description: "Thoughtful service that makes you feel at home.",
      icon_key: "users",
      sort_order: 40,
    },
  ],
  spaces: [
    {
      id: -1,
      slug: "deck",
      title: "The Deck",
      short_description:
        "An open-air dining experience with sweeping riverside views.",
      description:
        "An open-air dining experience with sweeping riverside views, where nature, fresh flavours and warm hospitality come together beautifully. Savour delightful moments in a serene setting, surrounded by the gentle charm of the landscape.",
      image_url: deckImage,
      sort_order: 10,
      features: [
        { icon_key: "waves", label: "Riverside View" },
        { icon_key: "leaf", label: "Open-Air Dining" },
        { icon_key: "concierge-bell", label: "Curated Menu" },
        { icon_key: "wine", label: "Ideal for Evenings" },
      ],
    },
    {
      id: -2,
      slug: "dining-area",
      title: "Dining Area",
      short_description:
        "A warm and elegant space for relaxed, all-day dining.",
      description:
        "Discover a welcoming dining space where thoughtfully designed interiors, warm lighting and delightful cuisine create a memorable experience. Enjoy comforting flavours, elegant surroundings and heartfelt hospitality in an atmosphere made for lingering moments.",
      image_url: diningAreaImage,
      sort_order: 20,
      features: [
        { icon_key: "sparkles", label: "Warm Interiors" },
        { icon_key: "concierge-bell", label: "All-Day Dining" },
        { icon_key: "leaf", label: "Fresh Flavours" },
        { icon_key: "wine", label: "Intimate Dining" },
      ],
    },
    {
      id: -3,
      slug: "lawn",
      title: "The Lawn",
      short_description:
        "A picturesque setting for leisurely meals and special gatherings.",
      description:
        "Set amidst lush greenery and open skies, The Lawn offers a charming outdoor setting for leisurely dining, intimate gatherings and special celebrations. Enjoy memorable moments surrounded by nature, with open spaces and a refreshing sense of tranquillity.",
      image_url: lawnImage,
      sort_order: 30,
      features: [
        { icon_key: "mountain", label: "Natural Setting" },
        { icon_key: "leaf", label: "Open-Air Space" },
        { icon_key: "sparkles", label: "Special Moments" },
        { icon_key: "wine", label: "Evening Dining" },
      ],
    },
    {
      id: -4,
      slug: "bar",
      title: "The Bar",
      short_description:
        "Curated beverages, handcrafted cocktails and a laid-back vibe.",
      description:
        "Unwind in an elegant yet relaxed atmosphere, where a thoughtfully curated selection of beverages and inviting surroundings set the mood for intimate conversations and memorable evenings.",
      image_url: barImage,
      sort_order: 40,
      features: [
        { icon_key: "wine", label: "Curated Beverages" },
        { icon_key: "sparkles", label: "Warm Ambience" },
        { icon_key: "concierge-bell", label: "Thoughtful Service" },
        { icon_key: "leaf", label: "Relaxed Setting" },
      ],
    },
  ],
};

const diningSpaceImagesBySlug: Record<string, string> = {
  deck: deckImage,
  "dining-area": diningAreaImage,
  lawn: lawnImage,
  bar: barImage,
};

export function diningSpaceImageForSlug(slug: string): string | null {
  return diningSpaceImagesBySlug[slug] ?? null;
}