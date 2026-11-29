import { isoToBerlinInput, nextOccurrence } from "@/lib/schedule";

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

/** What the church writes in a service's calendar entry. */
export const serviceNote = (lang: "en" | "de", address: string, zoom: string) =>
  lang === "de" ? `Vor Ort: ${address}, oder online über Zoom: ${zoom}` : `In person at ${address}, or online on Zoom: ${zoom}`;

export const prayerNote = (lang: "en" | "de", zoom: string) =>
  lang === "de" ? `Über Zoom teilnehmen: ${zoom}` : `Join on Zoom: ${zoom}`;
