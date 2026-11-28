import { de as deLocale } from "date-fns/locale";

import type { Locale } from "./config";

export { locales, LANG_COOKIE, type Locale } from "./config";

export function asLocale(value: string | undefined): Locale {
  return value === "de" ? "de" : "en";
}

/** English pages keep their plain URLs; German ones live under /de. */
export function localeHref(lang: Locale, href: string): string {
  if (!href.startsWith("/") || href.startsWith("//") || href.startsWith("/admin")) return href;
  if (lang === "en") return href;
  return href === "/" ? "/de" : `/de${href}`;
}

/** Removes a leading /de or /en so pages can be compared regardless of language. */
export function stripLocale(pathname: string): string {
  const stripped = pathname.replace(/^\/(de|en)(?=\/|$)/, "");
  return stripped || "/";
}

/** date-fns locale for the language (undefined = date-fns' English default). */
export function dateLocale(lang: Locale) {
  return lang === "de" ? deLocale : undefined;
}

/** Intl locale tag for dates and numbers. */
export function intlLocale(lang: Locale) {
  return lang === "de" ? "de-DE" : "en-GB";
}

/** Picks the German column (e.g. `hero_heading_de`) when there is one, else the English column. */
export function localized<T extends object>(row: T | null | undefined, key: keyof T & string, lang: Locale): string | undefined {
  if (!row) return undefined;
  const record = row as Record<string, unknown>;
  const german = lang === "de" ? record[`${key}_de`] : undefined;
  const value = (typeof german === "string" && german.trim() ? german : record[key]) as string | null | undefined;
  return value ?? undefined;
}

/** Props Next.js passes to every page under app/[lang]. */
export type LangPageProps = { params: Promise<{ lang: string }> };

export async function pageLang({ params }: LangPageProps): Promise<Locale> {
  return asLocale((await params).lang);
}
