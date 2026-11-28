import { Clock, MapPin, Navigation, Bus, Car, TrainFront } from "lucide-react";
import { Button } from "@/components/ui/button";
import DirectionsMap from "@/components/directions-map";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import AddToCalendar from "@/components/add-to-calendar";
import { siteConfig } from "@/lib/site-config";
import { getServiceTimes, getSiteSettings } from "@/lib/data";
import { stockImages } from "@/lib/images";
import { pageLang, type LangPageProps } from "@/lib/i18n";
import { common } from "@/lib/i18n/common";
import { SERVICE_HOURS, weeklyServices, zoomUrl } from "@/lib/schedule";

const en = {
  meta: "Visit Us",
  eyebrow: "Join Us",
  title: "Service times & location",
  subtitle: "We'd love to see you this week. Here's when we meet and how to find us.",
  findUs: "Find Us",
  gettingHere: "Getting here",
  address: "Our address",
  transport: [
    { label: "By U-Bahn", sub: "U1 to Scharfreiterring" },
    { label: "By Bus", sub: "Bus 55" },
    { label: "By Car", sub: "Free parking available nearby" },
  ],
  directions: "Get Directions",
  expect: "What to expect",
  calendarNote: `Online on Zoom: ${zoomUrl}`,
};

const de: typeof en = {
  meta: "Besuch uns",
  eyebrow: "Komm vorbei",
  title: "Gottesdienstzeiten & Anfahrt",
  subtitle: "Wir freuen uns, dich diese Woche zu sehen. Hier erfährst du, wann wir uns treffen und wie du uns findest.",
  findUs: "So findest du uns",
  gettingHere: "Anfahrt",
  address: "Unsere Adresse",
  transport: [
    { label: "Mit der U-Bahn", sub: "U1 bis Scharfreiterring" },
    { label: "Mit dem Bus", sub: "Bus 55" },
    { label: "Mit dem Auto", sub: "Kostenlose Parkplätze in der Nähe" },
  ],
  directions: "Route planen",
  expect: "Was dich erwartet",
  calendarNote: `Online über Zoom: ${zoomUrl}`,
};

const transportIcons = [TrainFront, Bus, Car];

export async function generateMetadata(props: LangPageProps) {
  const lang = await pageLang(props);
  return { title: (lang === "de" ? de : en).meta };
}

export default async function VisitPage(props: LangPageProps) {
  const lang = await pageLang(props);
  const t = lang === "de" ? de : en;
  const c = common(lang);
  const [services, settings] = await Promise.all([getServiceTimes(), getSiteSettings()]);

  const list =
    services.length > 0
      ? services.map((s) => ({ label: s.label, weekday: s.day_of_week, time: s.time.slice(0, 5) }))
      : weeklyServices.map((s) => ({
          label: lang === "de" ? s.title_de : s.title,
          weekday: s.weekday,
          time: `${String(s.hour).padStart(2, "0")}:00`,
        }));

  const address1 = settings?.address_line1 || siteConfig.address.line1;
  const address2 = settings?.address_line2 || siteConfig.address.line2;
  const mapSrc = settings?.map_embed_src || siteConfig.mapEmbedSrc;
  const directionsUrl = settings?.map_directions_url || siteConfig.mapDirectionsUrl;
  const location = `${address1}, ${address2}`;

  return (
    <>
      <PageHero
        eyebrow={t.eyebrow}
        title={t.title}
        subtitle={t.subtitle}
        image={stockImages.sanctuary}
        crumbs={[{ label: c.home, href: "/" }, { label: t.meta }]}
        breadcrumbLabel={c.breadcrumb}
      />

      {/* Service times — the most important info, front and centre */}
      <section className="section relative z-10 -mt-12">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {list.map((s, i) => (
            <Reveal key={s.label} delay={0.1 * i}>
              <div className="rounded-4xl border border-navy-100/70 bg-white p-8 shadow-lift">
                <div className="flex items-center gap-6">
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gold-gradient text-navy-950 shadow-glow">
                    <Clock className="h-7 w-7" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">{c.daysPlural[s.weekday]}</p>
                    <p className="mt-1 font-display text-2xl font-semibold text-navy-900">{s.label}</p>
                  </div>
                  <p className="ml-auto font-display text-4xl font-semibold tabular-nums text-navy-900">{s.time}</p>
                </div>
                <AddToCalendar
                  className="mt-6"
                  filename={`christ-embassy-${s.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  weekly={[
                    {
                      title: `${s.label} · Christ Embassy Nürnberg`,
                      description: t.calendarNote,
                      location,
                      weekday: s.weekday,
                      time: s.time,
                      hours: SERVICE_HOURS,
                    },
                  ]}
                />
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section grid grid-cols-1 gap-12 py-24 lg:grid-cols-2 lg:py-28">
        <Reveal className="space-y-8">
          <div>
            <span className="eyebrow">{t.findUs}</span>
            <h2 className="container-heading mt-4">{t.gettingHere}</h2>
          </div>
          <div className="flex gap-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy-900 text-gold-400">
              <MapPin className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-xl font-semibold text-navy-900">{t.address}</h3>
              <p className="mt-1 text-lg text-navy-500">
                {address1}
                <br />
                {address2}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {t.transport.map((item, i) => {
              const Icon = transportIcons[i];
              return (
                <div key={item.label} className="rounded-3xl border border-navy-100/70 bg-white p-5 shadow-card">
                  <Icon className="h-6 w-6 text-gold-600" />
                  <p className="mt-3 font-semibold text-navy-900">{item.label}</p>
                  <p className="mt-1 text-sm text-navy-500">{item.sub}</p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-3">
            <Button href={directionsUrl} target="_blank" rel="noopener noreferrer" variant="secondary" size="lg">
              <Navigation className="h-4 w-4" /> {t.directions}
            </Button>
            <Button href="/new-here" variant="light" size="lg">
              {t.expect}
            </Button>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <DirectionsMap src={mapSrc} href={directionsUrl} address={address1} className="h-full min-h-[460px] shadow-lift" />
        </Reveal>
      </section>
    </>
  );
}
