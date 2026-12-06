import { resolveMediaUrl } from "@/utils/resolveMediaUrl";

/** Use CMS text when non-empty; otherwise the static design default. */
export function pickCmsText(
  value: string | null | undefined,
  fallback: string,
): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

/** Use CMS URL when non-empty; otherwise the static design default. */
export function pickCmsUrl(
  value: string | null | undefined,
  fallback: string,
): string {
  const trimmed = value?.trim();
  if (trimmed) {
    return resolveMediaUrl(trimmed) ?? trimmed;
  }
  return fallback;
}