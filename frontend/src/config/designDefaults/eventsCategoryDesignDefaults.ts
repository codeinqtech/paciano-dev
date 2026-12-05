import weddingBanner from "@/images/events/wedding-banner.png";
import weddingAdvantage1 from "@/images/events/wedding-adv1.png";
import weddingAdvantage2 from "@/images/events/dech-wedding.png";
import weddingAdvantage3 from "@/images/events/wedding-adv2.png";
import weddingAdvantage4 from "@/images/events/wedding-banner.png";
import corporateBanner from "@/images/events/corporate-banner.png";
import corporateAdvantage1 from "@/images/events/corporate.jpg";
import corporateAdvantage2 from "@/images/events/corporate-adv1.png";
import corporateAdvantage3 from "@/images/events/corporate.jpg";
import corporateAdvantage4 from "@/images/events/corporate-banner.png";
import weddingLandingPreview from "@/images/events/wedding.png";
import corporateLandingPreview from "@/images/events/corporate.jpg";

export type EventCategoryDesignConfig = {
  hero: {
    eventType: string;
    titleLine1: string;
    titleLine2: string;
    description: string;
    image: string;
    imageAlt: string;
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
  landingPreviewImage: string;
};

/** Static copy & assets from the PACIANO design (`weddingEventConfig`). */
export const weddingCategoryDesignDefaults: EventCategoryDesignConfig = {
  hero: {
    eventType: "Weddings & Celebrations",
    titleLine1: "Beautiful Moments,",
    titleLine2: "Timeless Celebrations",
    description:
      "Celebrate love and togetherness in a setting touched by nature and timeless charm. From intimate ceremonies to grand wedding celebrations, let Paciano turn your special moments into memories to cherish forever.",
    image: weddingBanner,
    imageAlt: "Wedding celebration at Paciano",
  },
  advantage: {
    eyebrow: "THE PACIANO EXPERIENCE",
    titleLine1: "Love, Laughter &",
    titleLine2: "Lasting Memories",
    description:
      "A naturally beautiful setting, warm hospitality and thoughtful details create the perfect backdrop for your special celebration.",
    features: [
      {
        title: "Wedding Ceremonies",
        description:
          "Beautiful settings for exchanging vows and beginning forever.",
        icon: "heart",
      },
      {
        title: "Wedding Receptions",
        description: "Elegant spaces for celebrating with family and friends.",
        icon: "flower",
      },
      {
        title: "Family Celebrations",
        description:
          "Meaningful moments shared with the people closest to you.",
        icon: "users-round",
      },
      {
        title: "Special Moments",
        description:
          "Thoughtfully curated experiences for every wedding occasion.",
        icon: "sparkles",
      },
    ],
    images: [
      {
        src: weddingAdvantage1,
        alt: "Bengali wedding venue at Paciano",
      },
      {
        src: weddingAdvantage2,
        alt: "Wedding mandap decoration at Paciano",
      },
      {
        src: weddingAdvantage3,
        alt: "Wedding banquet lawn at Paciano",
      },
      {
        src: weddingAdvantage4,
        alt: "Wedding dining arrangement at Paciano",
      },
    ],
  },
  venues: {
    eyebrow: "CELEBRATION SPACES",
    title1: "A Setting For",
    title2: "Your Forever",
    description:
      "Find the perfect setting for every chapter of your wedding celebration, from intimate ceremonies to grand receptions.",
    items: [
      {
        title: "Dech Spaces",
        description:
          "Celebrate beneath the open sky in a naturally beautiful setting.",
        image: weddingAdvantage2,
        capacity: "Up to 150 Guests",
        setup: "Open-air Setting",
      },
      {
        title: "Elegant Indoor Spaces",
        description:
          "Beautifully arranged spaces for intimate celebrations and receptions.",
        image: weddingAdvantage4,
        capacity: "Up to 150 Guests",
        setup: "Open-air Setting",
      },
      {
        title: "Outdoor Lawn Spaces",
        description:
          "Beautifully arranged spaces for intimate celebrations and receptions.",
        image: weddingAdvantage4,
        capacity: "Up to 150 Guests",
        setup: "Open-air Setting",
      },
      {
        title: "Elegant Hall Spaces",
        description:
          "Beautifully arranged spaces for intimate celebrations and receptions.",
        image: weddingAdvantage4,
        capacity: "Up to 150 Guests",
        setup: "Open-air Setting",
      },
    ],
  },
  landingPreviewImage: weddingLandingPreview,
};

/** Static copy & assets from the PACIANO design (`corporateEventConfig`). */
export const corporateCategoryDesignDefaults: EventCategoryDesignConfig = {
  hero: {
    eventType: "Corporate Gatherings",
    titleLine1: "Where Ideas Meet",
    titleLine2: "Inspiring Spaces",
    description:
      "Bring people together in a setting where fresh ideas flourish. From meaningful meetings and team retreats to corporate celebrations, experience thoughtful hospitality and inspiring surroundings at Paciano.",
    image: corporateBanner,
    imageAlt: "Corporate event at Paciano",
  },
  advantage: {
    eyebrow: "THE PACIANO EXPERIENCE",
    titleLine1: "Inspired by Nature",
    titleLine2: "Designed for Connection",
    description:
      "A natural setting, attentive hospitality and thoughtfully curated experiences come together to make every corporate gathering exceptional.",
    features: [
      {
        title: "Conferences & Meetings",
        description:
          "Purposeful spaces for productive discussions and presentations.",
        icon: "presentation",
      },
      {
        title: "Executive Retreats",
        description:
          "Step away from the everyday and bring leadership teams together in a refreshing natural setting.",
        icon: "chart",
      },
      {
        title: "Corporate Networking",
        description:
          "Create valuable connections and meaningful professional relationships.",
        icon: "handshake",
      },
      {
        title: "Leadership Summits",
        description:
          "An inspiring setting for executive dialogue, vision and strategic decisions.",
        icon: "landmark",
      },
    ],
    images: [
      {
        src: corporateAdvantage1,
        alt: "Corporate conference setup at Paciano",
      },
      {
        src: corporateAdvantage2,
        alt: "Corporate gathering at Paciano",
      },
      {
        src: corporateAdvantage3,
        alt: "Outdoor corporate networking at Paciano",
      },
      {
        src: corporateAdvantage4,
        alt: "Corporate dining experience at Paciano",
      },
    ],
  },
  venues: {
    eyebrow: "OUR VENUES",
    title1: "The Perfect Setting",
    title2: "For Every Gathering",
    description:
      "Discover versatile settings designed to host everything from intimate meetings to larger corporate gatherings.",
    items: [
      {
        title: "The Deck – Event Spaces",
        description:
          "An open-air setting with scenic surroundings, perfect for corporate gatherings, networking sessions and memorable team experiences.",
        image: corporateAdvantage2,
        capacity: "Up to 150 Guests",
        setup: "Open-air Setting",
      },
      {
        title: "Conference Room",
        description:
          "Open-air settings surrounded by nature for engaging gatherings.",
        image: corporateAdvantage1,
        capacity: "Up to 150 Guests",
        setup: "Open-air Setting",
      },
      {
        title: "Outdoor Lawn Spaces",
        description:
          "Open-air settings surrounded by nature for relaxed and engaging gatherings.",
        image: corporateBanner,
        capacity: "Up to 150 Guests",
        setup: "Open-air Setting",
      },
      {
        title: "Outdoor Gathering Spaces",
        description:
          "Open-air settings surrounded by nature for relaxed and engaging gatherings.",
        image: corporateAdvantage3,
        capacity: "Up to 150 Guests",
        setup: "Open-air Setting",
      },
    ],
  },
  landingPreviewImage: corporateLandingPreview,
};