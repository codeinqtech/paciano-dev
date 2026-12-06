import {
  contactDetailsDesignDefaults,
  contactPageDesignDefaults,
  type ContactPagePublicDefaults,
} from "@/config/designDefaults/contactDesignDefaults";
import { pickCmsText, pickCmsUrl } from "@/lib/cmsFallback";
import type { ContactDetailRecord } from "@/context/ContactPageContext";

export type MergedContactPage = ContactPagePublicDefaults;

export function mergeContactPage(
  cms: Record<string, unknown> | null | undefined,
): MergedContactPage {
  const d = contactPageDesignDefaults;
  const row = cms ?? {};

  return {
    banner_image: pickCmsUrl(
      row.banner_image as string | null,
      d.banner_image,
    ),
    heading_one: pickCmsText(row.heading_one as string | null, d.heading_one),
    heading_two: pickCmsText(row.heading_two as string | null, d.heading_two),
    heading_highlight: pickCmsText(
      row.heading_highlight as string | null,
      d.heading_highlight,
    ),
    connect_with_us: pickCmsText(
      row.connect_with_us as string | null,
      d.connect_with_us,
    ),
    connect_with_us_supporting_text: pickCmsText(
      row.connect_with_us_supporting_text as string | null,
      d.connect_with_us_supporting_text,
    ),
    connect_with_us_image_one: pickCmsUrl(
      row.connect_with_us_image_one as string | null,
      d.connect_with_us_image_one,
    ),
    connect_with_us_image_two: pickCmsUrl(
      row.connect_with_us_image_two as string | null,
      d.connect_with_us_image_two,
    ),
    subtitle_one: pickCmsText(
      row.subtitle_one as string | null,
      d.subtitle_one,
    ),
    subtitle_two: pickCmsText(
      row.subtitle_two as string | null,
      d.subtitle_two,
    ),
    send_us_message_text: pickCmsText(
      row.send_us_message_text as string | null,
      d.send_us_message_text,
    ),
    whatsapp_number: pickCmsText(
      row.whatsapp_number as string | null,
      d.whatsapp_number,
    ),
    until_we_meet_text: pickCmsText(
      row.until_we_meet_text as string | null,
      d.until_we_meet_text,
    ),
    until_we_meet_video: (() => {
      const raw = row.until_we_meet_video as string | null | undefined;
      const trimmed = raw?.trim();
      if (!trimmed) {
        return d.until_we_meet_video;
      }
      return pickCmsUrl(trimmed, trimmed);
    })(),
    until_we_meet_poster: d.until_we_meet_poster,
  };
}

export function mergeContactDetails(
  cms: ContactDetailRecord[] | null | undefined,
): ContactDetailRecord[] {
  if (cms?.length) {
    return cms
      .filter((item) => Boolean(item.is_active))
      .sort((a, b) => a.sort_order - b.sort_order);
  }
  return contactDetailsDesignDefaults;
}