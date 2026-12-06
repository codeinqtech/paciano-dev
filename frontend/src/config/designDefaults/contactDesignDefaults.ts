import bannerImg from "@/images/contact/contact-banner.png";
import convImg1 from "@/images/contact/about-bigimg.png";
import convImg2 from "@/images/contact/teagarden.png";
import storyPosterFallback from "@/images/contact/nestled-in-the-heart-of-nature.png";

export type ContactPagePublicDefaults = {
  banner_image: string;
  heading_one: string;
  heading_two: string;
  heading_highlight: string;
  connect_with_us: string;
  connect_with_us_supporting_text: string;
  connect_with_us_image_one: string;
  connect_with_us_image_two: string;
  subtitle_one: string;
  subtitle_two: string;
  send_us_message_text: string;
  whatsapp_number: string;
  until_we_meet_text: string;
  until_we_meet_video: string | null;
  until_we_meet_poster: string;
};

export const contactPageDesignDefaults: ContactPagePublicDefaults = {
  banner_image: bannerImg,
  heading_one: "Let's Begin",
  heading_two: "Your Paciano Story.",
  heading_highlight: "",
  connect_with_us: "A Conversation",
  connect_with_us_supporting_text: "Before Your Stay",
  connect_with_us_image_one: convImg1,
  connect_with_us_image_two: convImg2,
  subtitle_one:
    "Whether you're planning a quiet retreat, a family celebration, a corporate banquet, or a curated experience — we're here to craft an experience around what matters to you.",
  subtitle_two:
    "Reach out and let's create something meaningful together, surrounded by the forests, rivers and stories of Paciano.",
  send_us_message_text:
    "Share a little about what you're looking for, and we'll be in touch to arrange something truly special.",
  whatsapp_number: "918597666577",
  until_we_meet_text:
    "May the memories of your stay in Paciano linger long after you leave, and they stay in your heart.",
  until_we_meet_video: null,
  until_we_meet_poster: storyPosterFallback,
};

export type ContactDetailPublicDefault = {
  id: number;
  type: string;
  label: string;
  value: string;
  icon: string;
  sort_order: number;
  is_active: boolean;
};

export const contactDetailsDesignDefaults: ContactDetailPublicDefault[] = [
  {
    id: -1,
    type: "phone",
    label: "Reservation",
    value: "+91 85976 66577",
    icon: "phone",
    sort_order: 10,
    is_active: true,
  },
  {
    id: -2,
    type: "email",
    label: "General Enquiries",
    value: "info@paciano.in",
    icon: "mail",
    sort_order: 20,
    is_active: true,
  },
];