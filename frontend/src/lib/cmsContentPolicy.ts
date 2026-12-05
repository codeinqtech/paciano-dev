/**
 * Public CMS loading policy (all page hooks should follow):
 *
 * 1. Show Paciano loader while fetching (`loading: true`).
 * 2. On success: merge API payload with design defaults (`pickCmsText` / `pickCmsUrl`).
 * 3. On empty API or network failure: merge `null` → full design defaults.
 * 4. Never flash empty UI after the loader — `data` from hooks is always display-ready.
 *
 * Implemented in: useDiningPageContent, useEventsContent, useGalleryContent,
 * useContactPageContent, useAboutPageContent; Home uses section-level fallbacks in components.
 * Stay page uses static design in StayPageContent after the loader gate.
 */
export {};