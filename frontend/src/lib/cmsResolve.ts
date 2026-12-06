/** Use CMS text when non-empty; otherwise keep the built-in default copy. */
export function pickCmsString(
  value: string | null | undefined,
  fallback: string,
): string {
  const trimmed = typeof value === "string" ? value.trim() : "";
  return trimmed || fallback;
}

export function cmsStringOrNull(
  value: string | null | undefined,
): string | null {
  const trimmed = typeof value === "string" ? value.trim() : "";
  return trimmed || null;
}

export function cmsArray<T>(cms: T[] | null | undefined, fallback: T[]): T[] {
  return cms?.length ? cms : fallback;
}

export function mergeStringRecord<T extends Record<string, string | null>>(
  defaults: T,
  cms: Partial<T> | null | undefined,
): T {
  const out = { ...defaults };
  if (!cms) {
    return out;
  }

  for (const key of Object.keys(defaults) as (keyof T)[]) {
    const value = cms[key];
    if (typeof value === "string" && value.trim()) {
      out[key] = value.trim() as T[keyof T];
    }
  }

  return out;
}

export function mergeContactPageRecord(
  defaults: Record<string, unknown>,
  cms: Record<string, unknown> | null | undefined,
): Record<string, unknown> {
  const out = { ...defaults };
  if (!cms) {
    return out;
  }

  for (const key of Object.keys(defaults)) {
    const value = cms[key];
    if (typeof value === "string" && value.trim()) {
      out[key] = value.trim();
    } else if (value != null && typeof value !== "string") {
      out[key] = value;
    }
  }

  return out;
}