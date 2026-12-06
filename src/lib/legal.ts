/**
 * Facts the privacy policy and data deletion pages show. Facebook links to
 * both pages from its login dialog, so keep them accurate.
 */
export const LEGAL = {
  /** Who runs the app, is responsible for residents' data and takes requests. */
  operator: { en: "Péter Csutorás", hu: "Csutorás Péter" },
  /** Bump when either page's text changes (YYYY-MM-DD). */
  lastUpdated: "2026-12-06",
} as const;
