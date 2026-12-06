import type { ContactDetailRecord } from "@/context/ContactPageContext";
import { mergeContactPageRecord } from "@/lib/cmsResolve";

import contactBanner from "@/images/contact/contact-banner.png";
import connectImageOne from "@/images/contact/about-bigimg.png";
import connectImageTwo from "@/images/contact/teagarden.png";

export const DEFAULT_CONTACT_PAGE: Record<string, unknown> = {
  banner_image: contactBanner,
  heading_one: "Let's Begin",
  heading_two: "Your Paciano Story.",
  heading_highlight: null,
  connect_with_us: "A Conversation",
  connect_with_us_supporting_text: "Before Your Stay",
  connect_with_us_image_one: connectImageOne,
  connect_with_us_image_two: connectImageTwo,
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
};

export const DEFAULT_CONTACT_DETAILS: ContactDetailRecord[] = [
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

export function mergeContactPage(
  cms: Record<string, unknown> | null | undefined,
): Record<string, unknown> {
  return mergeContactPageRecord(DEFAULT_CONTACT_PAGE, cms);
}

export function mergeContactDetails(
  cms: ContactDetailRecord[] | null | undefined,
): ContactDetailRecord[] {
  if (!cms?.length) {
    return DEFAULT_CONTACT_DETAILS;
  }

  const active = cms
    .filter((item) => Boolean(item.is_active))
    .sort((a, b) => a.sort_order - b.sort_order);

  return active.length ? active : DEFAULT_CONTACT_DETAILS;
}