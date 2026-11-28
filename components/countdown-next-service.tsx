"use client";

import { useEffect, useState } from "react";
import type { ServiceTime } from "@/types/database";
import { nextOccurrence, weeklyServices } from "@/lib/schedule";
import { useLang } from "@/lib/i18n/client";

type Upcoming = { date: Date; label: string };

/** Next featured service in Nürnberg time, wherever the visitor is. */
function getNextService(services: ServiceTime[], fallbackLabel: (weekday: number) => string): Upcoming | null {
  const now = new Date();
  const list =
    services.length > 0
      ? services.map((s) => {
          const [h, m = 0] = s.time.split(":").map(Number);
          return { weekday: s.day_of_week, hour: h, minute: m, label: s.label };
        })
      : weeklyServices.map((s) => ({ weekday: s.weekday, hour: s.hour, minute: 0, label: fallbackLabel(s.weekday) }));

  let best: Upcoming | null = null;
  for (const s of list) {
    const date = new Date(nextOccurrence(now, [s.weekday], [s.hour], 0).getTime() + s.minute * 60_000);
    if (!best || date < best.date) best = { date, label: s.label };
  }
  return best;
}

const text = {
  en: { next: "Next Service", units: ["Days", "Hrs", "Min", "Sec"], countdownTo: "Countdown to" },
  de: { next: "Nächster Gottesdienst", units: ["Tage", "Std", "Min", "Sek"], countdownTo: "Countdown bis" },
};

export default function CountdownNextService({ services }: { services: ServiceTime[] }) {
  const lang = useLang();
  const t = text[lang];
  const featured = services.filter((s) => s.is_next_feature);
  const pool = featured.length > 0 ? featured : services;
  const fallbackLabel = (weekday: number) => {
    const s = weeklyServices.find((w) => w.weekday === weekday)!;
    return lang === "de" ? s.title_de : s.title;
  };

  const [remaining, setRemaining] = useState<{ days: number; hours: number; minutes: number; seconds: number } | null>(null);
  const [label, setLabel] = useState(() => fallbackLabel(0));

  useEffect(() => {
    const tick = () => {
      const next = getNextService(pool, fallbackLabel);
      if (!next) return;
      setLabel(next.label);
      const diff = Math.max(0, next.date.getTime() - Date.now());
      setRemaining({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const units = [remaining?.days, remaining?.hours, remaining?.minutes, remaining?.seconds].map((value, i) => ({
    value: value ?? 0,
    label: t.units[i],
  }));

  return (
    <div className="glass flex flex-col gap-5 rounded-3xl p-5 sm:flex-row sm:items-center sm:gap-8 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-400 opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold-400" />
        </span>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-300">{t.next}</p>
          <p className="font-display text-lg font-medium text-white">{label}</p>
        </div>
      </div>
      <div className="flex gap-2 sm:gap-3" role="timer" aria-live="off" aria-label={`${t.countdownTo} ${label}`}>
        {units.map((u, i) => (
          <div key={u.label} className="flex items-center gap-2 sm:gap-3">
            <div className="flex w-14 flex-col items-center rounded-2xl bg-white/[0.06] py-2.5 ring-1 ring-white/10 sm:w-16">
              <span className="font-display text-2xl font-semibold tabular-nums text-white">{String(u.value).padStart(2, "0")}</span>
              <span className="text-[10px] font-medium uppercase tracking-widest text-navy-300">{u.label}</span>
            </div>
            {i < units.length - 1 && <span className="hidden text-navy-400 sm:block">:</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
