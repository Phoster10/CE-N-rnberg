import { icsFile, prayerNote, serviceNote, weeklyToEntry, type CalendarEntry } from "@/lib/calendar";
import { getAllEvents, getServiceTimes, getSiteSettings } from "@/lib/data";
import {
  churchAddress,
  nextOccurrence,
  PRAYER_HOURS,
  SERVICE_HOURS,
  weeklyServices,
  zoomPrayer,
  zoomUrl,
} from "@/lib/schedule";
import { siteConfig } from "@/lib/site-config";

const HOUR = 3_600_000;
const CHURCH = "Christ Embassy Nürnberg";

/**
 * Serves "Add to calendar" files: ?event=<id>, ?weekly=<weekday>,
 * ?service=<weekday>&time=HH:mm or ?prayer=1, plus &lang=en|de.
 * Only the church's own events can be requested, never free text.
 */
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const lang = query.get("lang") === "de" ? "de" : "en";
  const entries = await findEntries(query, lang);
  if (entries.length === 0) return new Response("Not found", { status: 404 });

  return new Response(icsFile(entries), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      // "inline" lets Safari open it in Calendar; other browsers save it under this name.
      "Content-Disposition": 'inline; filename="christ-embassy.ics"',
      "Cache-Control": "no-store",
    },
  });
}

async function findEntries(query: URLSearchParams, lang: "en" | "de"): Promise<CalendarEntry[]> {
  const eventId = query.get("event");
  if (eventId) {
    const e = (await getAllEvents()).find((event) => event.id === eventId);
    if (!e) return [];
    const start = new Date(e.start_at);
    const end = e.end_at ? new Date(e.end_at) : new Date(start.getTime() + SERVICE_HOURS * HOUR);
    return [
      {
        title: e.title,
        description: [e.description, e.registration_url].filter(Boolean).join("\n\n") || undefined,
        location: e.location || churchAddress,
        start: start.toISOString(),
        end: end.toISOString(),
      },
    ];
  }

  if (query.has("prayer")) {
    const title = lang === "de" ? zoomPrayer.title_de : zoomPrayer.title;
    return zoomPrayer.hours.map((hour) => {
      const start = nextOccurrence(new Date(), [0, 1, 2, 3, 4, 5, 6], [hour], 0);
      return {
        title: `${title} · ${CHURCH}`,
        description: prayerNote(lang, zoomUrl),
        location: "Zoom",
        start: start.toISOString(),
        end: new Date(start.getTime() + PRAYER_HOURS * HOUR).toISOString(),
        repeat: "daily" as const,
      };
    });
  }

  const builtIn = weeklyServices.map((s) => ({
    weekday: s.weekday as number,
    time: `${String(s.hour).padStart(2, "0")}:00`,
    label: lang === "de" ? s.title_de : s.title,
  }));

  const weekly = query.get("weekly");
  if (weekly !== null) {
    const s = builtIn.find((service) => String(service.weekday) === weekly);
    return s ? [serviceEntry(s, churchAddress, lang)] : [];
  }

  // The Visit page lists the service times saved in the dashboard, if there are any.
  const [services, settings] = await Promise.all([getServiceTimes(), getSiteSettings()]);
  const list = services.length > 0 ? services.map((s) => ({ label: s.label, weekday: s.day_of_week, time: s.time.slice(0, 5) })) : builtIn;
  const s = list.find((service) => String(service.weekday) === query.get("service") && service.time === query.get("time"));
  if (!s) return [];
  const address = `${settings?.address_line1 || siteConfig.address.line1}, ${settings?.address_line2 || siteConfig.address.line2}`;
  return [serviceEntry(s, address, lang)];
}

function serviceEntry(s: { label: string; weekday: number; time: string }, address: string, lang: "en" | "de") {
  return weeklyToEntry({
    title: `${s.label} · ${CHURCH}`,
    description: serviceNote(lang, address, zoomUrl),
    location: address,
    weekday: s.weekday,
    time: s.time,
    hours: SERVICE_HOURS,
  });
}
