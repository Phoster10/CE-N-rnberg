"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Clock, ExternalLink, Facebook, Video } from "lucide-react";
import AddToCalendar, { type CalendarEntry } from "@/components/add-to-calendar";
import {
  churchAddress,
  formatBerlin,
  nextOccurrence,
  PRAYER_HOURS,
  SERVICE_HOURS,
  weeklyServices,
  zoomPrayer,
  zoomUrl,
} from "@/lib/schedule";
import { useLang } from "@/lib/i18n/client";

const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
const HOUR = 3_600_000;
const clock = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

const text = {
  en: {
    every: "Every",
    everyDay: "Every day",
    live: "Live on Facebook & Zoom",
    germanTime: "(German time)",
    joinZoom: "Join on Zoom",
    watchFacebook: "Watch on Facebook",
    calendarNote: (zoom: string) => `In person at ${churchAddress}, or online on Zoom: ${zoom}`,
    prayerNote: (zoom: string) => `Join on Zoom: ${zoom}`,
  },
  de: {
    every: "Jeden",
    everyDay: "Jeden Tag",
    live: "Live auf Facebook & Zoom",
    germanTime: "(deutsche Zeit)",
    joinZoom: "Über Zoom teilnehmen",
    watchFacebook: "Auf Facebook ansehen",
    calendarNote: (zoom: string) => `Vor Ort: ${churchAddress}, oder online über Zoom: ${zoom}`,
    prayerNote: (zoom: string) => `Über Zoom teilnehmen: ${zoom}`,
  },
};

/**
 * The recurring services and prayer times. The page is cached, so the dates are
 * recalculated in the browser to keep them current.
 */
export default function RegularGatherings({ renderedAt, facebookUrl }: { renderedAt: number; facebookUrl: string }) {
  const lang = useLang();
  const t = text[lang];
  const [now, setNow] = useState(() => new Date(renderedAt));

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);

  const services = weeklyServices
    .map((s) => ({
      ...s,
      title: lang === "de" ? s.title_de : s.title,
      description: lang === "de" ? s.description_de : s.description,
      start: nextOccurrence(now, [s.weekday], [s.hour], 2),
    }))
    .sort((a, b) => a.start.getTime() - b.start.getTime());
  const nextPrayer = nextOccurrence(now, EVERY_DAY, zoomPrayer.hours, 1);
  const prayerTitle = lang === "de" ? zoomPrayer.title_de : zoomPrayer.title;

  const serviceEntry = (s: (typeof services)[number]): CalendarEntry => {
    const start = nextOccurrence(new Date(), [s.weekday], [s.hour], 0);
    return {
      title: `${s.title} · Christ Embassy Nürnberg`,
      description: t.calendarNote(zoomUrl),
      location: churchAddress,
      start: start.toISOString(),
      end: new Date(start.getTime() + SERVICE_HOURS * HOUR).toISOString(),
      repeat: "weekly",
    };
  };

  const prayerEntries = (): CalendarEntry[] =>
    zoomPrayer.hours.map((hour) => {
      const start = nextOccurrence(new Date(), EVERY_DAY, [hour], 0);
      return {
        title: `${prayerTitle} · Christ Embassy Nürnberg`,
        description: t.prayerNote(zoomUrl),
        location: "Zoom",
        start: start.toISOString(),
        end: new Date(start.getTime() + PRAYER_HOURS * HOUR).toISOString(),
        repeat: "daily",
        label: clock(hour),
      };
    });

  return (
    <div className="space-y-6">
      {services.map((s) => (
        <article key={s.weekday} className={cardClass}>
          <DateBlock date={s.start} lang={lang} />
          <div className="p-8">
            <h3 className="font-display text-3xl font-semibold text-navy-900">{s.title}</h3>
            <p className="mt-3 max-w-2xl leading-relaxed text-navy-500">{s.description}</p>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-navy-500">
              <span className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-gold-600" />
                {clock(s.hour)}
              </span>
              <span className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-gold-600" />
                {t.every} {formatBerlin(s.start, { weekday: "long" }, lang)}
              </span>
              <span className="flex items-center gap-2">
                <Video className="h-4 w-4 text-gold-600" />
                {t.live}
              </span>
            </div>
            <AddToCalendar entries={() => [serviceEntry(s)]} filename={`christ-embassy-${s.weekday === 0 ? "sunday" : "midweek"}`} className="mt-6" />
          </div>
          <div className="flex flex-wrap items-center gap-3 px-8 pb-8 md:flex-col md:justify-center md:pb-0">
            <JoinLink href={zoomUrl}>
              {t.joinZoom} <ExternalLink className="h-4 w-4" />
            </JoinLink>
            <a
              href={facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-navy-200 px-6 py-3 text-sm font-semibold text-navy-900 transition-colors hover:bg-navy-50"
            >
              <Facebook className="h-4 w-4" /> {t.watchFacebook}
            </a>
          </div>
        </article>
      ))}

      <article className={cardClass}>
        <DateBlock date={nextPrayer} lang={lang} />
        <div className="p-8">
          <h3 className="font-display text-3xl font-semibold text-navy-900">{prayerTitle}</h3>
          <p className="mt-3 max-w-2xl leading-relaxed text-navy-500">{lang === "de" ? zoomPrayer.description_de : zoomPrayer.description}</p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-navy-500">
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gold-600" />
              {zoomPrayer.hours.map(clock).join(" · ")} {t.germanTime}
            </span>
            <span className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-gold-600" />
              {t.everyDay}
            </span>
            <span className="flex items-center gap-2">
              <Video className="h-4 w-4 text-gold-600" />
              Zoom
            </span>
          </div>
          <AddToCalendar entries={prayerEntries} filename="christ-embassy-daily-prayer" className="mt-6" />
        </div>
        <div className="flex items-center px-8 pb-8 md:pb-0">
          <JoinLink href={zoomUrl}>
            {t.joinZoom} <ExternalLink className="h-4 w-4" />
          </JoinLink>
        </div>
      </article>
    </div>
  );
}

const cardClass =
  "grid grid-cols-1 rounded-4xl border border-navy-100/70 bg-white shadow-card transition-all duration-500 hover:shadow-lift md:grid-cols-[auto_1fr_auto]";

function JoinLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-full bg-gold-gradient px-6 py-3 text-sm font-semibold text-navy-950 shadow-glow transition-transform hover:-translate-y-0.5"
    >
      {children}
    </a>
  );
}

function DateBlock({ date, lang }: { date: Date; lang: "en" | "de" }) {
  return (
    <div className="flex min-h-[10rem] flex-col items-center justify-center rounded-t-4xl bg-navy-gradient px-10 py-8 text-center text-white md:w-64 md:rounded-l-4xl md:rounded-tr-none">
      <span className="text-xs font-bold uppercase tracking-[0.3em] text-gold-400">{formatBerlin(date, { month: "long" }, lang)}</span>
      <span className="block font-display text-7xl font-semibold leading-none">{formatBerlin(date, { day: "2-digit" }, lang)}</span>
      <span className="mt-1 block text-sm text-navy-200">{formatBerlin(date, { weekday: "long" }, lang)}</span>
    </div>
  );
}
