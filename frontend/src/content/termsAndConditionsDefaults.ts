export type TermsSectionDefault = {
  id: number;
  icon: string;
  label: string;
  content: string;
  is_active: boolean;
  sort_order: number;
};

export const DEFAULT_TERMS_INTRO =
  "By using our website, services, or making a booking at Paciano, you agree to the following terms and conditions.";

export const DEFAULT_TERMS_LAST_UPDATED = "19 November 2026";

export const DEFAULT_TERMS_CONTACT_HELP_TEXT =
  "For any questions or clarification regarding our bookings, payments, cancellations, or terms of stay, our team will be happy to assist you.";

export const DEFAULT_TERMS_CONTACT_EMAIL = "info@paciano.in";

export const DEFAULT_TERMS_SECTIONS: TermsSectionDefault[] = [
  {
    id: 1,
    icon: "clock-3",
    label: "Check-in/Check-Out timing",
    content: "Check-in Time: 1:00 PM\nCheck-out Time: 11:00 AM",
    is_active: true,
    sort_order: 0,
  },
  {
    id: 2,
    icon: "clock-3",
    label: "Early Check-in Policy",
    content:
      "Early check-in is subject to room availability and will incur a charge of Rs. 750.00/- per hour, applicable for a maximum of 4 hours. In the event that you arrive earlier than the permissible early check-in window, the full nightly rate may apply.",
    is_active: true,
    sort_order: 1,
  },
  {
    id: 3,
    icon: "log-out",
    label: "Late Checkout Policy",
    content:
      "Late checkouts between 12 noon and before 4 pm will be charged Rs. 750.00/- per hour. After 4pm, guests will be charged one night’s room rate.",
    is_active: true,
    sort_order: 2,
  },
  {
    id: 4,
    icon: "users-round",
    label: "Family Plan Policy",
    content:
      "One Children age 6 and under, sleep free in existing room bedding. Rollaway is charged INR 1000+ taxes per person per night. The maximum number of extra beds/children's cots permitted in a room is One.",
    is_active: true,
    sort_order: 3,
  },
  {
    id: 5,
    icon: "id-card",
    label: "ID Requirement",
    content:
      "For security purposes, valid Indian Government approved photo identification with address is required at check-in for all guests occupying the room. Acceptable forms include a driver's license, passport, or other Government-approved ID.",
    is_active: true,
    sort_order: 4,
  },
  {
    id: 6,
    icon: "car-front",
    label: "Parking Policy",
    content:
      "Parking is at the owners' risk. Overnight parking is available only for in-house guests free of cost after stipulated security checks. The hotel is not liable in the case of theft of or damage to any vehicle or contents.",
    is_active: true,
    sort_order: 5,
  },
  {
    id: 7,
    icon: "cigarette",
    label: "Smoking Policy",
    content:
      "Smoking in Guest room, Public area will attract a penalty of 5,000.00/- INR per occurrence + applicable GST.",
    is_active: true,
    sort_order: 6,
  },
  {
    id: 8,
    icon: "wallet-cards",
    label: "Payment Policy",
    content:
      "At the time of Check in, Hotel will collect Room and taxes with approved credit card provided at check in or alternative mode of payment provided for the entire stay reserved. Physical presence of the card holder may be required.",
    is_active: true,
    sort_order: 7,
  },
  {
    id: 9,
    icon: "utensils-crossed",
    label: "Outside Food and Beverage Policy",
    content:
      "Hotel does not allow outside food and beverages to be brought in the hotel. Outside food and beverage consumption by resident guests is considered on their risk and hotel will not be liable for any damage or health concerns.",
    is_active: true,
    sort_order: 8,
  },
  {
    id: 10,
    icon: "user-round-check",
    label: "Visitor Policy",
    content:
      "Hotel does not allow outside visitors, who are not registered with the hotel as occupants inside the guest room corridor or guest rooms. Guests meetings and entertainments are permitted in public areas only.",
    is_active: true,
    sort_order: 9,
  },
  {
    id: 11,
    icon: "paw-print",
    label: "Pet Policy",
    content:
      "We are happy to welcome your traveling pet companions only with prior intimation. Pets are allowed to stay with pet owners only in room but pets are not allowed in the bed, sofa or chairs.",
    is_active: true,
    sort_order: 10,
  },
  {
    id: 12,
    icon: "waves",
    label: "Swimming Pool and Hotel Facility Use Policy",
    content:
      "Use of recreational facilities, such as the pool, is governed by minimum age requirements. As a general guideline, these services can only be used or requested by guests 15 years of age and above.",
    is_active: true,
    sort_order: 11,
  },
  {
    id: 13,
    icon: "shield-check",
    label: "Security Policy",
    content:
      "The hotel reserves the right of admission. For security reasons, all rooms will be checked once every 24 hours for occupation and usage. Duplicate keys to the guest room will not be issued without the guest's presence.",
    is_active: true,
    sort_order: 12,
  },
  {
    id: 14,
    icon: "trees",
    label: "Natural Landscaping Disclaimer",
    content:
      "Hotel is located in dense green landscaped land. The hotel has vast open area. Due to its natural landscape the hotel residents / guests / employees may face concerns with flora and fauna from time to time.",
    is_active: true,
    sort_order: 13,
  },
  {
    id: 15,
    icon: "scale",
    label: "Dispute Resolution and Jurisdiction",
    content:
      "If any dispute or differences of opinion arise between the client / guests in relation to or in connection with Paciano, they will undertake negotiation in good faith with a view to resolve the matter amicably.",
    is_active: true,
    sort_order: 14,
  },
];

export type ResolvedTermsPageData = {
  banner_url: string | null;
  content: string;
  last_updated: string;
  contact_help_text: string;
  contact_email: string;
  sections: TermsSectionDefault[];
};

export function getDefaultTermsPageData(): ResolvedTermsPageData {
  return {
    banner_url: null,
    content: DEFAULT_TERMS_INTRO,
    last_updated: DEFAULT_TERMS_LAST_UPDATED,
    contact_help_text: DEFAULT_TERMS_CONTACT_HELP_TEXT,
    contact_email: DEFAULT_TERMS_CONTACT_EMAIL,
    sections: DEFAULT_TERMS_SECTIONS.map((section) => ({ ...section })),
  };
}

type ApiTermsPayload = {
  banner_url?: string | null;
  content?: string | null;
  last_updated?: string | null;
  contact_help_text?: string | null;
  contact_email?: string | null;
  sections?: Array<{
    id: number;
    icon: string | null;
    label: string;
    content: string | null;
    is_active: boolean | number | string;
    sort_order?: number;
  }>;
} | null;

export function resolveTermsPageData(
  api: ApiTermsPayload,
): ResolvedTermsPageData {
  const defaults = getDefaultTermsPageData();

  if (!api) {
    return defaults;
  }

  const sections =
    api.sections && api.sections.length > 0
      ? api.sections.map((section, index) => ({
          id: section.id,
          icon: section.icon ?? "file-text",
          label: section.label,
          content: section.content ?? "",
          is_active:
            section.is_active === true ||
            section.is_active === 1 ||
            section.is_active === "1",
          sort_order: section.sort_order ?? index,
        }))
      : defaults.sections;

  return {
    banner_url: api.banner_url ?? null,
    content: api.content?.trim() || defaults.content,
    last_updated: api.last_updated?.trim() || defaults.last_updated,
    contact_help_text:
      api.contact_help_text?.trim() || defaults.contact_help_text,
    contact_email: api.contact_email?.trim() || defaults.contact_email,
    sections,
  };
}