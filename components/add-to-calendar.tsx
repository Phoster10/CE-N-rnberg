"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarPlus, ChevronDown, Download } from "lucide-react";
import { useLang } from "@/lib/i18n/client";
import { common } from "@/lib/i18n/common";
import { isoToBerlinInput, nextOccurrence } from "@/lib/schedule";
import { cn } from "@/lib/utils";

export type CalendarEntry = {
  title: string;
  description?: string;
  location?: string;
  /** ISO timestamp of the (first) start. */
  start: string;
  /** ISO timestamp of the (first) end. */
  end: string;
  repeat?: "weekly" | "daily";
  /** Shown in the menu when several entries share one button, e.g. "05:00". */
  label?: string;
};

/** A service that repeats every week at a Nürnberg clock time, e.g. Sundays "10:00". */
export type WeeklyEntry = {
  title: string;
  description?: string;
  location?: string;
  weekday: number;
  time: string;
  hours: number;
};

/** The next start of a weekly service as a calendar entry that repeats. */
export function weeklyToEntry(w: WeeklyEntry, now = new Date()): CalendarEntry {
  const [h, m = 0] = w.time.split(":").map(Number);
  const start = new Date(nextOccurrence(now, [w.weekday], [h], 0).getTime() + m * 60_000);
  return {
    title: w.title,
    description: w.description,
    location: w.location,
    start: start.toISOString(),
    end: new Date(start.getTime() + w.hours * 3_600_000).toISOString(),
    repeat: "weekly",
  };
}

const TZID = "Europe/Berlin";

/** "2026-11-29T10:00" → "20261129T100000", in Nürnberg time. */
const berlinStamp = (iso: string) => isoToBerlinInput(iso).replace(/[-:]/g, "") + "00";
/** UTC "20261129T090000Z". */
const utcStamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

const rrule = (repeat?: CalendarEntry["repeat"]) =>
  repeat === "weekly" ? "RRULE:FREQ=WEEKLY" : repeat === "daily" ? "RRULE:FREQ=DAILY" : null;

export function googleCalendarUrl(e: CalendarEntry) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    // Nürnberg clock times plus ctz keep repeating events on the right hour after a clock change.
    dates: `${berlinStamp(e.start)}/${berlinStamp(e.end)}`,
    ctz: TZID,
  });
  if (e.description) params.set("details", e.description);
  if (e.location) params.set("location", e.location);
  const rule = rrule(e.repeat);
  if (rule) params.set("recur", rule);
  return `https://calendar.google.com/calendar/render?${params}`;
}

const escapeText = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** Lines longer than 75 characters are folded, as the iCalendar format requires. */
function fold(line: string) {
  const parts: string[] = [];
  for (let i = 0; i < line.length; i += 73) parts.push((i ? " " : "") + line.slice(i, i + 73));
  return parts.join("\r\n");
}

const VTIMEZONE = [
  "BEGIN:VTIMEZONE",
  `TZID:${TZID}`,
  "BEGIN:DAYLIGHT",
  "TZOFFSETFROM:+0100",
  "TZOFFSETTO:+0200",
  "TZNAME:CEST",
  "DTSTART:19700329T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
  "END:DAYLIGHT",
  "BEGIN:STANDARD",
  "TZOFFSETFROM:+0200",
  "TZOFFSETTO:+0100",
  "TZNAME:CET",
  "DTSTART:19701025T030000",
  "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
  "END:STANDARD",
  "END:VTIMEZONE",
];

export function icsFile(entries: CalendarEntry[]) {
  const now = utcStamp(new Date().toISOString());
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Christ Embassy Nürnberg//Website//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", ...VTIMEZONE];
  entries.forEach((e, i) => {
    const rule = rrule(e.repeat);
    lines.push(
      "BEGIN:VEVENT",
      `UID:${utcStamp(e.start)}-${i}-${e.title.replace(/[^a-z0-9]/gi, "").toLowerCase()}@christembassy-nuernberg.de`,
      `DTSTAMP:${now}`,
      `DTSTART;TZID=${TZID}:${berlinStamp(e.start)}`,
      `DTEND;TZID=${TZID}:${berlinStamp(e.end)}`,
      ...(rule ? [rule] : []),
      `SUMMARY:${escapeText(e.title)}`,
      ...(e.description ? [`DESCRIPTION:${escapeText(e.description)}`] : []),
      ...(e.location ? [`LOCATION:${escapeText(e.location)}`] : []),
      "END:VEVENT"
    );
  });
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n");
}

/** A button that adds one or more events to Google Calendar or any calendar app via an .ics file. */
export default function AddToCalendar({
  entries,
  weekly,
  filename,
  dark = false,
  className,
}: {
  /** Fixed entries, or a function run when the menu opens (client components only). */
  entries?: CalendarEntry[] | (() => CalendarEntry[]);
  /** Weekly services, worked out from the next date when the menu opens. */
  weekly?: WeeklyEntry[];
  filename: string;
  dark?: boolean;
  className?: string;
}) {
  const t = common(useLang()).calendar;
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<CalendarEntry[]>([]);
  const [upward, setUpward] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    if (!open) {
      // Open upwards when the button is too close to the bottom of the screen.
      const rect = ref.current?.getBoundingClientRect();
      setUpward(Boolean(rect && window.innerHeight - rect.bottom < 280 && rect.top > 280));
      const fixed = typeof entries === "function" ? entries() : entries ?? [];
      setList([...fixed, ...(weekly ?? []).map((w) => weeklyToEntry(w))]);
    }
    setOpen((o) => !o);
  };

  const itemClass = "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-navy-800 transition-colors hover:bg-navy-50";

  return (
    <div ref={ref} className={cn("relative inline-block", className)}>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-haspopup="menu"
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition-colors",
          dark ? "border-white/25 text-white hover:bg-white/10" : "border-navy-200 text-navy-900 hover:bg-navy-50"
        )}
      >
        <CalendarPlus className="h-4 w-4" /> {t.add}
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div role="menu" className={cn(
            "absolute left-0 z-30 w-64 animate-menu-in rounded-2xl border border-navy-100 bg-white p-1.5 shadow-lift",
            upward ? "bottom-full mb-2" : "top-full mt-2"
          )}>
          {list.map((e) => (
            <a key={e.start + e.title} role="menuitem" href={googleCalendarUrl(e)} target="_blank" rel="noopener noreferrer" className={itemClass} onClick={() => setOpen(false)}>
              <CalendarPlus className="h-4 w-4 shrink-0 text-gold-600" />
              {t.google}
              {list.length > 1 && e.label && <span className="ml-auto text-xs text-navy-400">{e.label}</span>}
            </a>
          ))}
          <a
            role="menuitem"
            href={`data:text/calendar;charset=utf-8,${encodeURIComponent(icsFile(list))}`}
            download={`${filename}.ics`}
            className={itemClass}
            onClick={() => setOpen(false)}
          >
            <Download className="h-4 w-4 shrink-0 text-gold-600" />
            {t.ics}
            {list.length > 1 && <span className="ml-auto text-xs text-navy-400">{t.allTimes}</span>}
          </a>
        </div>
      )}
    </div>
  );
}
