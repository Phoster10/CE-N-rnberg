import "server-only";

/**
 * Reads today's Rhapsody of Realities from read.rhapsodyofrealities.org.
 * The page embeds the day's devotional as JSON (`window.dailyDevotional = {…};`),
 * with an English `article` and, when `?lang=` is given, a `translation`.
 */

export const RHAPSODY_SOURCE_URL = "https://read.rhapsodyofrealities.org/";

type SourceArticle = {
  title?: string;
  upload_date?: string;
  content_body?: string;
  opening_scripture?: string;
  option?: string;
  confession_or_prayer?: string;
  further_study?: string;
  photo_link?: string;
};

type SourcePayload = {
  date?: string;
  article?: SourceArticle | null;
  translation?: SourceArticle | null;
};

export type RhapsodyDay = {
  title: string;
  scripture: string | null;
  body: string;
  prayerLabel: string | null;
  prayer: string | null;
  furtherStudy: string | null;
  imageUrl: string | null;
};

export type RhapsodyFetchResult = {
  date: string;
  en: RhapsodyDay;
  /** Null when the German translation is not out yet. */
  de: RhapsodyDay | null;
};

async function fetchPayload(lang?: string): Promise<SourcePayload> {
  const url = lang ? `${RHAPSODY_SOURCE_URL}?lang=${encodeURIComponent(lang)}` : RHAPSODY_SOURCE_URL;
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0", Accept: "text/html" },
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  const html = await res.text();
  const match = html.match(/window\.dailyDevotional\s*=\s*(\{.*?\});\s*$/m);
  if (!match) throw new Error("Could not find the devotional on the page; the site's layout may have changed.");
  return JSON.parse(match[1]) as SourcePayload;
}

export async function fetchTodayRhapsody(): Promise<RhapsodyFetchResult> {
  const english = await fetchPayload();
  const en = english.article ? toDay(english.article) : null;
  if (!en) throw new Error("The page had no English devotional.");
  const date = english.date || english.article?.upload_date;
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`Unexpected date on the page: ${date}`);

  let de: RhapsodyDay | null = null;
  try {
    const german = await fetchPayload("german");
    // Only trust a translation of the same day's article.
    if (german.translation && german.date === date) de = toDay(german.translation, en.imageUrl, false);
  } catch {
    // German is optional: keep the English entry and try again on the next run.
  }
  return { date, en, de };
}

function toDay(a: SourceArticle, fallbackImage: string | null = null, english = true): RhapsodyDay | null {
  const title = clean(a.title);
  const scripture = clean(a.opening_scripture);
  const paragraphs = htmlToParagraphs(a.content_body ?? "");
  // The body opens with the same verse as `opening_scripture`; it's already shown above the text.
  if (scripture && paragraphs.length > 1 && sameText(paragraphs[0], scripture)) paragraphs.shift();
  const body = paragraphs.join("\n");
  if (!title || !body) return null;

  const option = clean(a.option);
  return {
    // German capitalisation can't be guessed (nouns are capitalised), so German titles stay as published.
    title: english ? titleCase(title) : title,
    scripture,
    body,
    prayerLabel: option ? option.charAt(0).toUpperCase() + option.slice(1).toLowerCase() : null,
    prayer: clean(a.confession_or_prayer),
    furtherStudy: clean(a.further_study),
    imageUrl: clean(a.photo_link) || fallbackImage,
  };
}

/** Turns the article HTML into plain paragraphs, one per line. */
function htmlToParagraphs(html: string): string[] {
  return html
    .replace(/<br\s*\/?>/gi, " ")
    .split(/<\/p>|<\/div>|<\/h\d>/i)
    .map((part) => clean(decodeEntities(part.replace(/<[^>]*>/g, ""))))
    .filter((p): p is string => Boolean(p));
}

function decodeEntities(text: string): string {
  const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", hellip: "…", mdash: "—", ndash: "–" };
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
    if (code[0] === "#") {
      const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : whole;
    }
    return named[code.toLowerCase()] ?? whole;
  });
}

function clean(value: string | null | undefined): string | null {
  const text = (value ?? "").replace(/\s+/g, " ").trim();
  return text || null;
}

function sameText(a: string, b: string) {
  const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  return norm(a) === norm(b);
}

/** "THE PRIMACY OF DIVINE LIGHT" → "The Primacy of Divine Light"; leaves mixed-case titles alone. */
function titleCase(title: string) {
  if (title !== title.toUpperCase()) return title;
  const small = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "in", "of", "on", "or", "the", "to", "with"]);
  return title
    .toLowerCase()
    .split(" ")
    .map((w, i) => (i > 0 && small.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}
