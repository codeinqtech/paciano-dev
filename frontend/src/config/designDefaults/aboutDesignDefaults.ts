import aboutBanner from "@/images/about/about-banner.png";
import storyImage from "@/images/about/paciano-story.png";
import type { AboutContentBlock, AboutPageContent } from "@/hooks/useAboutPageContent";

const heroBlock: AboutContentBlock = {
  section_key: "hero",
  eyebrow: "THE SOUL OF PACIANO",
  heading_line_1: "Where Nature Whispers,",
  heading_line_2: null,
  heading_accent: "Luxury Lingers.",
  body_text:
    "An intimate escape where refined comfort, natural beauty, and thoughtful hospitality come together in perfect harmony.",
  image_url: aboutBanner,
};

const storyBlock: AboutContentBlock = {
  section_key: "story",
  eyebrow: null,
  heading_line_1: "Where Moments Linger",
  heading_line_2: null,
  heading_accent: "Where Nature Embraces You.",
  body_text:
    "Nestled in the heart of nature, Paciano is more than a destination — it is a feeling of stillness, warmth and timeless beauty waiting to be discovered.",
  image_url: storyImage,
};

export const aboutPageDesignDefaults: AboutPageContent = {
  intro: null,
  experiences: null,
  blocks: {
    hero: heroBlock,
    story: storyBlock,
  },
  values: [],
};