/**
 * Gatherings that happen every week or every day. All times are Nürnberg time,
 * whatever time zone the server or the visitor is in.
 */

const TIME_ZONE = "Europe/Berlin";
const HOUR = 60 * 60 * 1000;

export const weeklyServices = [
  {
    title: "Sunday Service",
    title_de: "Sonntagsgottesdienst",
    description: "Join us for an amazing time in God's presence.",
    description_de: "Erlebe mit uns eine wunderbare Zeit in Gottes Gegenwart.",
    weekday: 0,
    hour: 10,
  },
  {
    title: "Midweek Service",
    title_de: "Gottesdienst unter der Woche",
    description: "A midweek encounter with the Word.",
    description_de: "Eine Begegnung mit Gottes Wort mitten in der Woche.",
    weekday: 3,
    hour: 18,
  },
];

/** Typical length of a gathering, for calendar entries. */
export const SERVICE_HOURS = 2;
export const PRAYER_HOURS = 1;

/** Where in-person services take place. */
export const churchAddress = "Thomas-Mann-Straße 60, 90471 Nürnberg, Germany";

/** One Zoom room for the daily prayers and for streaming both services. */
export const zoomUrl = "https://us06web.zoom.us/j/5647700167?pwd=aTV5RWxDazRCZGJwVkZFcUpXVGtNZz09#success";

export const zoomPrayer = {
  title: "Daily Prayers on Zoom",
  title_de: "Tägliches Gebet auf Zoom",
  description: "Pray with us every day, wherever you are.",
  description_de: "Bete jeden Tag mit uns, wo immer du bist.",
  hours: [5, 20, 23],
};

function berlinParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((p) => p.type === type)!.value);
  return { year: get("year"), month: get("month"), day: get("day"), hour: get("hour"), minute: get("minute") };
}

/** The instant at which Nürnberg clocks read `hour`:00, `dayOffset` days from today. */
function berlinTime(now: Date, dayOffset: number, hour: number) {
  const today = berlinParts(now);
  const wall = Date.UTC(today.year, today.month - 1, today.day + dayOffset, hour);
  const seen = berlinParts(new Date(wall));
  const offset = Date.UTC(seen.year, seen.month - 1, seen.day, seen.hour, seen.minute) - wall;
  return { date: new Date(wall - offset), weekday: new Date(wall).getUTCDay() };
}

/**
 * Next start on one of the given weekdays and hours. A gathering stays listed
 * for `lingerHours` after it starts, so it doesn't vanish while it's running.
 */
export function nextOccurrence(now: Date, weekdays: number[], hours: number[], lingerHours: number): Date {
  // Start from yesterday: a late-night session can still be running after midnight.
  for (let dayOffset = -1; dayOffset <= 8; dayOffset++) {
    for (const hour of hours) {
      const { date, weekday } = berlinTime(now, dayOffset, hour);
      if (weekdays.includes(weekday) && date.getTime() + lingerHours * HOUR > now.getTime()) return date;
    }
  }
  throw new Error("No upcoming occurrence found");
}

export function formatBerlin(date: Date, options: Intl.DateTimeFormatOptions, lang: "en" | "de" = "en") {
  return new Intl.DateTimeFormat(lang === "de" ? "de-DE" : "en-GB", { timeZone: TIME_ZONE, ...options }).format(date);
}

/** "2026-11-29T10:00" read as Nürnberg time, as an ISO timestamp. */
export function berlinInputToIso(value: string): string {
  const [datePart, timePart = "00:00"] = value.split("T");
  const [y, mo, d] = datePart.split("-").map(Number);
  const [h, mi] = timePart.split(":").map(Number);
  const wall = Date.UTC(y, mo - 1, d, h, mi);
  const seen = berlinParts(new Date(wall));
  const offset = Date.UTC(seen.year, seen.month - 1, seen.day, seen.hour, seen.minute) - wall;
  return new Date(wall - offset).toISOString();
}

/** An ISO timestamp as the "YYYY-MM-DDTHH:mm" Nürnberg clock time a datetime input expects. */
export function isoToBerlinInput(iso: string): string {
  const p = berlinParts(new Date(iso));
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`;
}
