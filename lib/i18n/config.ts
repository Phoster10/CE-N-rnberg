// Kept free of other imports so the middleware bundle stays small.
export const locales = ["en", "de"] as const;
export type Locale = (typeof locales)[number];

/** Cookie that remembers a visitor's language choice. */
export const LANG_COOKIE = "lang";
