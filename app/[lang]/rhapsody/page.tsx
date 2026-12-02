import { ArrowUpRight, BookOpen } from "lucide-react";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { getTodayRhapsody } from "@/lib/data";
import { stockImages } from "@/lib/images";
import { fallbackRhapsody } from "@/lib/fallback-content";
import { formatBerlin } from "@/lib/schedule";
import { localized, pageLang, type LangPageProps } from "@/lib/i18n";
import { common } from "@/lib/i18n/common";

const en = {
  eyebrow: "Daily Devotional",
  subtitle: "Start every day with a fresh word from God's heart, by Pastor Chris Oyakhilome.",
  today: "Today",
  about: "Rhapsody of Realities is a daily devotional read by millions around the world in thousands of languages.",
  todays: "Today's Rhapsody",
  readMore: "Read more on Rhapsody of Realities",
  prayer: "Prayer",
  furtherStudy: "Further Study",
};

const de: typeof en = {
  eyebrow: "Tägliche Andacht",
  subtitle: "Beginne jeden Tag mit einem frischen Wort aus Gottes Herzen – von Pastor Chris Oyakhilome.",
  today: "Heute",
  about: "Rhapsody of Realities ist eine tägliche Andacht, die von Millionen Menschen weltweit in Tausenden von Sprachen gelesen wird.",
  todays: "Rhapsody von heute",
  readMore: "Mehr auf Rhapsody of Realities lesen",
  prayer: "Gebet",
  furtherStudy: "Weiterführendes Studium",
};

export const metadata = { title: "Rhapsody of Realities" };

export default async function RhapsodyPage(props: LangPageProps) {
  const lang = await pageLang(props);
  const t = lang === "de" ? de : en;
  const entry = await getTodayRhapsody();
  const fallback = fallbackRhapsody[lang];

  const title = localized(entry, "title", lang) || fallback.title;
  const scripture = entry ? localized(entry, "scripture_reference", lang) : fallback.scripture;
  const body = localized(entry, "body", lang) || fallback.body;
  const prayer = localized(entry, "prayer", lang);
  const prayerLabel = localized(entry, "prayer_label", lang) || t.prayer;
  const furtherStudy = localized(entry, "further_study", lang);
  const date = entry?.entry_date ? new Date(entry.entry_date) : new Date();

  return (
    <>
      <PageHero
        eyebrow={t.eyebrow}
        title="Rhapsody of Realities"
        subtitle={t.subtitle}
        image={entry?.cover_image_url || stockImages.bible}
        crumbs={[{ label: common(lang).home, href: "/" }, { label: "Rhapsody of Realities" }]}
        breadcrumbLabel={common(lang).breadcrumb}
      />
      <section className="section grid grid-cols-1 gap-12 py-24 lg:grid-cols-12 lg:py-32">
        <Reveal className="lg:col-span-4">
          <div className="sticky top-28 overflow-hidden rounded-4xl bg-navy-gradient p-8 text-white shadow-lift">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-gradient text-navy-950 shadow-glow">
              <BookOpen className="h-6 w-6" />
            </span>
            <p className="mt-8 text-xs font-semibold uppercase tracking-[0.25em] text-gold-400">{t.today}</p>
            <p className="mt-2 font-display text-5xl font-semibold leading-none">{formatBerlin(date, { day: "numeric" }, lang)}</p>
            <p className="mt-2 text-lg text-navy-200">
              {formatBerlin(date, { weekday: "long" }, lang)}, {formatBerlin(date, { month: "long", year: "numeric" }, lang)}
            </p>
            <div className="my-8 h-px bg-white/10" />
            <p className="text-sm leading-relaxed text-navy-300">{t.about}</p>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-8">
          <article className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">{t.todays}</p>
            <h2 className="mt-4 text-balance font-display text-4xl font-semibold leading-tight text-navy-900 sm:text-5xl">{title}</h2>
            {scripture && (
              <p className="mt-4 inline-flex rounded-2xl bg-gold-50 px-4 py-1.5 text-sm font-semibold text-gold-700 ring-1 ring-gold-200">{scripture}</p>
            )}
            <div className="mt-8 space-y-5 text-lg leading-[1.85] text-navy-700 first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-7xl first-letter:font-semibold first-letter:leading-[0.85] first-letter:text-gold-600">
              {body
                .split("\n")
                .filter(Boolean)
                .map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
            </div>
            {prayer && (
              <div className="mt-10 rounded-3xl bg-cream p-6 ring-1 ring-gold-200 sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">{prayerLabel}</p>
                <p className="mt-3 text-lg italic leading-relaxed text-navy-800">{prayer}</p>
              </div>
            )}
            {furtherStudy && (
              <p className="mt-6 text-sm text-navy-500">
                <span className="font-semibold uppercase tracking-[0.15em] text-navy-700">{t.furtherStudy}:</span> {furtherStudy}
              </p>
            )}
            <Button href={lang === "de" ? "https://read.rhapsodyofrealities.org/?lang=german" : "https://read.rhapsodyofrealities.org/"} target="_blank" rel="noopener noreferrer" variant="secondary" className="mt-10">
              {t.readMore} <ArrowUpRight className="h-4 w-4" />
            </Button>
          </article>
        </Reveal>
      </section>
    </>
  );
}
