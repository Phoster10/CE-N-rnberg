import { CalendarDays, Clock, ExternalLink, MapPin } from "lucide-react";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import RegularGatherings from "@/components/regular-gatherings";
import AddToCalendar from "@/components/add-to-calendar";
import Photo from "@/components/photo";
import { getAllEvents, getSiteSettings } from "@/lib/data";
import { siteConfig } from "@/lib/site-config";
import { churchAddress, formatBerlin, SERVICE_HOURS } from "@/lib/schedule";
import { stockImages } from "@/lib/images";
import { pageLang, type LangPageProps } from "@/lib/i18n";
import { common } from "@/lib/i18n/common";

const en = {
  meta: "Events",
  eyebrow: "What's On",
  title: "Events & gatherings",
  subtitle: "Services, conferences and special moments — there's always something happening in our church family.",
  regular: "Join us regularly",
  special: "Special events",
  register: "Register",
};

const de: typeof en = {
  meta: "Termine",
  eyebrow: "Was ansteht",
  title: "Termine & Treffen",
  subtitle: "Gottesdienste, Konferenzen und besondere Momente – in unserer Gemeindefamilie ist immer etwas los.",
  regular: "Regelmäßig dabei sein",
  special: "Besondere Veranstaltungen",
  register: "Anmelden",
};

const time = { hour: "2-digit", minute: "2-digit", hourCycle: "h23" } as const;

export async function generateMetadata(props: LangPageProps) {
  const lang = await pageLang(props);
  return { title: (lang === "de" ? de : en).meta };
}

export default async function EventsPage(props: LangPageProps) {
  const lang = await pageLang(props);
  const t = lang === "de" ? de : en;
  const [allEvents, settings] = await Promise.all([getAllEvents(), getSiteSettings()]);
  // Keep an event listed until it has finished.
  const now = Date.now();
  const events = allEvents.filter((e) => new Date(e.end_at ?? e.start_at).getTime() + (e.end_at ? 0 : SERVICE_HOURS * 3_600_000) > now);

  return (
    <>
      <PageHero
        eyebrow={t.eyebrow}
        title={t.title}
        subtitle={t.subtitle}
        image={stockImages.worship}
        crumbs={[{ label: common(lang).home, href: "/" }, { label: t.meta }]}
        breadcrumbLabel={common(lang).breadcrumb}
      />
      <section className="section py-24 lg:py-32">
        <h2 className="container-heading mb-10">{t.regular}</h2>
        <RegularGatherings renderedAt={Date.now()} facebookUrl={settings?.social_facebook || siteConfig.social.facebook} />

        {events.length > 0 && <h2 className="container-heading mb-10 mt-24">{t.special}</h2>}
        <div className="space-y-6">
          {events.map((e, i) => {
            const start = new Date(e.start_at);
            const end = e.end_at ? new Date(e.end_at) : new Date(start.getTime() + SERVICE_HOURS * 3_600_000);
            return (
              <Reveal key={e.id} delay={0.05 * Math.min(i, 4)}>
                <article className="group grid grid-cols-1 rounded-4xl border border-navy-100/70 bg-white shadow-card transition-all duration-500 hover:shadow-lift md:grid-cols-[auto_1fr_auto]">
                  <div className="relative flex min-h-[10rem] items-center justify-center overflow-hidden rounded-t-4xl bg-navy-gradient px-10 py-8 text-white md:w-64 md:rounded-l-4xl md:rounded-tr-none">
                    {e.poster_url && (
                      <Photo
                        src={e.poster_url}
                        alt=""
                        fill
                        sizes="(min-width: 768px) 256px, 100vw"
                        className="object-cover opacity-40 transition-transform duration-700 group-hover:scale-105"
                      />
                    )}
                    <div className="relative text-center">
                      <span className="block text-xs font-bold uppercase tracking-[0.3em] text-gold-400">{formatBerlin(start, { month: "long" }, lang)}</span>
                      <span className="block font-display text-7xl font-semibold leading-none">{formatBerlin(start, { day: "2-digit" }, lang)}</span>
                      <span className="mt-1 block text-sm text-navy-200">{formatBerlin(start, { weekday: "long" }, lang)}</span>
                    </div>
                  </div>
                  <div className="p-8">
                    <h3 className="font-display text-3xl font-semibold text-navy-900">{e.title}</h3>
                    {e.description && <p className="mt-3 max-w-2xl leading-relaxed text-navy-500">{e.description}</p>}
                    <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-navy-500">
                      <span className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-gold-600" />
                        {formatBerlin(start, time, lang)}
                        {e.end_at && ` – ${formatBerlin(end, time, lang)}`}
                      </span>
                      <span className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 text-gold-600" />
                        {formatBerlin(start, { day: "numeric", month: "long", year: "numeric" }, lang)}
                      </span>
                      {e.location && (
                        <span className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-gold-600" />
                          {e.location}
                        </span>
                      )}
                    </div>
                    <AddToCalendar
                      className="mt-6"
                      filename={`christ-embassy-${e.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}`}
                      entries={[
                        {
                          title: e.title,
                          description: [e.description, e.registration_url].filter(Boolean).join("\n\n") || undefined,
                          location: e.location || churchAddress,
                          start: start.toISOString(),
                          end: end.toISOString(),
                        },
                      ]}
                    />
                  </div>
                  {e.registration_url && (
                    <div className="flex items-center px-8 pb-8 md:pb-0">
                      <a
                        href={e.registration_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-gold-gradient px-6 py-3 text-sm font-semibold text-navy-950 shadow-glow transition-transform hover:-translate-y-0.5"
                      >
                        {t.register} <ExternalLink className="h-4 w-4" />
                      </a>
                    </div>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>
    </>
  );
}
