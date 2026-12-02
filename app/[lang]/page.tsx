import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Clock,
  Coffee,
  HandHeart,
  Heart,
  MapPin,
  Megaphone,
  Music,
  PlayCircle,
  Quote,
  Sparkles,
  Users,
} from "lucide-react";
import { Link } from "@/lib/i18n/client";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/card";
import CountdownNextService from "@/components/countdown-next-service";
import Reveal from "@/components/motion/reveal";
import HeroIn from "@/components/motion/hero-in";
import Photo from "@/components/photo";
import { HeroGlow } from "@/components/page-hero";
import { ministryImage, stockImages } from "@/lib/images";
import { localized, pageLang, type LangPageProps } from "@/lib/i18n";
import { common } from "@/lib/i18n/common";
import { fallbackMinistries, fallbackRhapsody } from "@/lib/fallback-content";
import { formatBerlin, nextOccurrence, weeklyServices } from "@/lib/schedule";
import {
  getActiveAnnouncements,
  getHomepageContent,
  getMinistries,
  getServiceTimes,
  getTestimonies,
  getTodayRhapsody,
  getUpcomingEvents,
  getWatchOnlineSettings,
} from "@/lib/data";

const en = {
  heroHeading: "Welcome to Christ Embassy Nürnberg",
  heroSub: "A Place of Love, Faith & God's Presence",
  verseText: "Call unto me, and I will answer thee, and shew thee great and mighty things, which thou knowest not.",
  verseRef: "Jeremiah 33:3",
  welcome:
    "Christ Embassy Nürnberg is a dynamic, Christ-centered church committed to winning souls, building believers, and raising leaders through the Word of God.",
  planVisit: "Plan Your Visit",
  watchLive: "Watch Live Now",
  watchOnline: "Watch Online",
  getDirections: "Get directions",
  marquee: ["Love", "Faith", "God's Presence", "Winning Souls", "Building Believers", "Raising Leaders", "Nürnberg & the Nations"],
  announcement: "Announcement",
  photoAlt: "Our church family gathered for worship",
  globalFamily: "Part of a global family",
  whoWeAre: "Who We Are",
  familyLead: "A church family built on",
  familyAccent: "love",
  familyEnd: "and the Word",
  pillars: [
    { title: "Winning Souls", text: "Sharing the Gospel of Christ in Nürnberg and to the nations." },
    { title: "Building Believers", text: "Growing strong in faith through the teaching of God's Word." },
    { title: "Raising Leaders", text: "Equipping every member to discover and fulfil their purpose." },
  ],
  discoverStory: "Discover Our Story",
  memoryVerse: "Memory Verse of the Week",
  firstSunday: "Your First Sunday",
  firstTitle: "Come as you are. We've saved you a seat.",
  firstDescription: "Visiting a new church can feel like a big step. Here's what you can expect when you join us.",
  steps: [
    { title: "A warm welcome", text: "Our welcome team will greet you at the door, help you find a seat and answer any questions." },
    { title: "Inspiring worship", text: "Expect vibrant praise, heartfelt worship and a life-changing message from God's Word." },
    { title: "Real community", text: "Stay after service to meet people, grab a drink and discover where you can belong." },
  ],
  whatToExpect: "What to Expect",
  locationTimes: "Location & Times",
  stayInvolved: "Stay Involved",
  upcoming: "Coming Up",
  viewAllEvents: "View all events",
  learnMore: "Learn more",
  everyWeek: "Every week",
  liveNow: "Live now",
  watchHeading: "Can't make it in person? Join us live.",
  watchText: "Join us on Facebook or Zoom, Sundays at 10:00 and Wednesdays at 18:00.",
  todaysRhapsody: "Today's Rhapsody",
  readDevotional: "Read today's devotional",
  getInvolved: "Get Involved",
  placeForYou: "There's a place for you here",
  ministriesText: "From kids to youth, worship to outreach — discover a community where you can grow, serve and belong.",
  exploreMinistries: "Explore all ministries",
  testimonies: "Testimonies",
  testimoniesTitle: "Lives changed by the goodness of God",
  testimoniesText: "Real stories from our church family. What He has done for others, He can do for you.",
  moreTestimonies: "Read more testimonies",
  cards: [
    {
      title: "Need prayer?",
      text: "Whatever you're facing, you don't have to face it alone. Our prayer team would be honoured to stand with you in faith.",
      cta: "Send a prayer request",
    },
    {
      title: "Partner with us",
      text: "Your generosity helps us spread the Gospel, build believers and serve our community here in Nürnberg and beyond.",
      cta: "Ways to give",
    },
  ],
  meetYou: "We'd love to meet you",
  seatLead: "Your seat is waiting",
  seatAccent: "this Sunday",
  seatText: "Experience a place of love, faith, and God's presence. Come as you are — you belong here.",
  planMyVisit: "Plan My Visit",
  directions: "Get Directions",
};

const de: typeof en = {
  heroHeading: "Willkommen bei Christ Embassy Nürnberg",
  heroSub: "Ein Ort der Liebe, des Glaubens & der Gegenwart Gottes",
  verseText: "Rufe mich an, so will ich dir antworten und will dir anzeigen große und gewaltige Dinge, die du nicht weißt.",
  verseRef: "Jeremia 33,3",
  welcome:
    "Christ Embassy Nürnberg ist eine lebendige Gemeinde, in deren Mitte Christus steht. Unser Anliegen ist es, Menschen für Jesus zu gewinnen, Gläubige im Glauben aufzubauen und durch Gottes Wort Leiter hervorzubringen.",
  planVisit: "Besuch planen",
  watchLive: "Jetzt live ansehen",
  watchOnline: "Online dabei sein",
  getDirections: "Anfahrt",
  marquee: ["Liebe", "Glaube", "Gottes Gegenwart", "Menschen gewinnen", "Gläubige aufbauen", "Leiter hervorbringen", "Nürnberg & die Nationen"],
  announcement: "Ankündigung",
  photoAlt: "Unsere Gemeindefamilie beim Gottesdienst",
  globalFamily: "Teil einer weltweiten Familie",
  whoWeAre: "Wer wir sind",
  familyLead: "Eine Gemeindefamilie, gegründet auf",
  familyAccent: "Liebe",
  familyEnd: "und Gottes Wort",
  pillars: [
    { title: "Menschen gewinnen", text: "Wir teilen das Evangelium von Christus in Nürnberg und mit den Nationen." },
    { title: "Gläubige aufbauen", text: "Durch die Lehre aus Gottes Wort wachsen wir stark im Glauben." },
    { title: "Leiter hervorbringen", text: "Wir helfen jedem, seine Bestimmung zu entdecken und zu leben." },
  ],
  discoverStory: "Unsere Geschichte",
  memoryVerse: "Merkvers der Woche",
  firstSunday: "Dein erster Sonntag",
  firstTitle: "Komm, wie du bist. Wir halten dir einen Platz frei.",
  firstDescription: "Eine neue Gemeinde zu besuchen, kann ein großer Schritt sein. Das erwartet dich bei uns.",
  steps: [
    { title: "Ein herzlicher Empfang", text: "Unser Begrüßungsteam empfängt dich an der Tür, hilft dir einen Platz zu finden und beantwortet deine Fragen." },
    { title: "Lebendiger Lobpreis", text: "Freu dich auf mitreißenden Lobpreis, Anbetung von Herzen und eine Botschaft aus Gottes Wort, die Leben verändert." },
    { title: "Echte Gemeinschaft", text: "Bleib nach dem Gottesdienst, lerne Leute kennen, trink etwas mit uns und entdecke, wo du dazugehörst." },
  ],
  whatToExpect: "Was dich erwartet",
  locationTimes: "Adresse & Zeiten",
  stayInvolved: "Bleib dabei",
  upcoming: "Demnächst",
  viewAllEvents: "Alle Termine",
  learnMore: "Mehr erfahren",
  everyWeek: "Jede Woche",
  liveNow: "Jetzt live",
  watchHeading: "Du kannst nicht vor Ort sein? Sei live dabei.",
  watchText: "Auf Facebook oder Zoom, sonntags um 10:00 und mittwochs um 18:00 Uhr.",
  todaysRhapsody: "Rhapsody von heute",
  readDevotional: "Zur heutigen Andacht",
  getInvolved: "Mach mit",
  placeForYou: "Hier ist ein Platz für dich",
  ministriesText: "Von Kindern bis Jugend, von Lobpreis bis Evangelisation – entdecke eine Gemeinschaft, in der du wachsen, dienen und dazugehören kannst.",
  exploreMinistries: "Alle Dienstbereiche",
  testimonies: "Zeugnisse",
  testimoniesTitle: "Leben, verändert durch Gottes Güte",
  testimoniesText: "Echte Geschichten aus unserer Gemeindefamilie. Was Gott für andere getan hat, kann er auch für dich tun.",
  moreTestimonies: "Weitere Zeugnisse",
  cards: [
    {
      title: "Brauchst du Gebet?",
      text: "Was auch immer du gerade durchmachst – du musst es nicht allein tragen. Unser Gebetsteam steht dir gern im Glauben zur Seite.",
      cta: "Gebetsanliegen senden",
    },
    {
      title: "Werde Partner",
      text: "Deine Großzügigkeit hilft uns, das Evangelium zu verbreiten, Gläubige aufzubauen und den Menschen hier in Nürnberg und darüber hinaus zu dienen.",
      cta: "Möglichkeiten zu spenden",
    },
  ],
  meetYou: "Wir freuen uns auf dich",
  seatLead: "Dein Platz wartet",
  seatAccent: "diesen Sonntag",
  seatText: "Erlebe einen Ort der Liebe, des Glaubens und der Gegenwart Gottes. Komm, wie du bist – du gehörst dazu.",
  planMyVisit: "Besuch planen",
  directions: "Anfahrt",
};

type Upcoming = { id: string; title: string; start: Date; description: string | null; poster_url: string | null; recurring: boolean };

export default async function HomePage(props: LangPageProps) {
  const lang = await pageLang(props);
  const t = lang === "de" ? de : en;
  const days = common(lang).daysPlural;

  const [content, services, events, testimonies, ministries, rhapsody, watch, announcements] = await Promise.all([
    getHomepageContent(),
    getServiceTimes(),
    getUpcomingEvents(3),
    getTestimonies(3),
    getMinistries(),
    getTodayRhapsody(),
    getWatchOnlineSettings(),
    getActiveAnnouncements(),
  ]);

  const heroHeading = (localized(content, "hero_heading", lang) || t.heroHeading).replace(/^(welcome to|willkommen bei)\s+/i, "");
  // Split the last word off so it can carry the gold accent.
  const lastSpace = heroHeading.lastIndexOf(" ");
  const headingLead = lastSpace > 0 ? heroHeading.slice(0, lastSpace) : "";
  const headingAccent = lastSpace > 0 ? heroHeading.slice(lastSpace + 1) : heroHeading;

  const heroSub = localized(content, "hero_subheading", lang) || t.heroSub;
  const verseText = localized(content, "memory_verse_text", lang) || t.verseText;
  const verseRef = localized(content, "memory_verse_reference", lang) || t.verseRef;
  const welcome = localized(content, "welcome_message", lang) || t.welcome;

  const serviceList =
    services.length > 0
      ? services.map((s) => ({ label: s.label, when: `${days[s.day_of_week]} · ${s.time.slice(0, 5)}` }))
      : weeklyServices.map((s) => ({
          label: lang === "de" ? s.title_de : s.title,
          when: `${days[s.weekday]} · ${String(s.hour).padStart(2, "0")}:00`,
        }));

  // Real events first; until there are any, the next weekly services.
  const now = new Date();
  const upcoming: Upcoming[] =
    events.length > 0
      ? events.map((e) => ({ id: e.id, title: e.title, start: new Date(e.start_at), description: e.description, poster_url: e.poster_url, recurring: false }))
      : weeklyServices
          .map((s) => ({
            id: `service-${s.weekday}`,
            title: lang === "de" ? s.title_de : s.title,
            start: nextOccurrence(now, [s.weekday], [s.hour], 2),
            description: lang === "de" ? s.description_de : s.description,
            poster_url: null,
            recurring: true,
          }))
          .sort((a, b) => a.start.getTime() - b.start.getTime());

  const ministryList = (ministries.length > 0 ? ministries.map((m) => ({ ...m, match: m.name })) : fallbackMinistries(lang))
    .slice(0, 4)
    .map((m) => ({ ...m, image_url: m.image_url || ministryImage(m.match) }));
  const isLive = watch?.is_live ?? false;
  const rhapsodyFallback = fallbackRhapsody[lang];
  const pillarIcons = [Heart, BookOpen, Sparkles];
  const stepIcons = [Coffee, Music, Users];

  return (
    <>
      {/* ───────────── HERO ───────────── */}
      <section className="grain relative isolate flex min-h-[100svh] items-end overflow-hidden bg-navy-950 text-white">
        <Photo
          src={content?.hero_image_url || stockImages.worship}
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-20 animate-slow-zoom object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-navy-950/70 to-navy-950/40" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950/80 via-navy-950/20 to-transparent" />
        <HeroGlow />

        <div className="section relative w-full pb-12 pt-40 sm:pb-16">
          <HeroIn>
            <span className="eyebrow text-gold-400">{heroSub}</span>
          </HeroIn>
          <HeroIn delay={0.1}>
            <h1 className="mt-6 max-w-5xl font-display text-[3.25rem] font-semibold leading-[0.98] tracking-tight sm:text-7xl lg:text-[6.5rem]">
              {headingLead && <span className="block">{headingLead}</span>}
              <span className="text-gold-shine italic">{headingAccent}</span>
            </h1>
          </HeroIn>
          <HeroIn delay={0.2}>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-navy-100/90">{welcome}</p>
          </HeroIn>
          <HeroIn delay={0.3}>
            <div className="mt-10 flex flex-wrap gap-4">
              <Button href="/new-here" size="lg" variant="primary">
                {t.planVisit} <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
              </Button>
              <Button href="/watch" size="lg" variant="outline">
                <PlayCircle className="h-5 w-5" /> {isLive ? t.watchLive : t.watchOnline}
              </Button>
            </div>
          </HeroIn>

          <HeroIn delay={0.45}>
            <div className="mt-16 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <CountdownNextService services={services} />
              <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
                {serviceList.map((s) => (
                  <div key={s.label} className="flex items-center gap-3">
                    <Clock className="h-4 w-4 text-gold-400" />
                    <div>
                      <p className="font-semibold text-white">{s.label}</p>
                      <p className="text-navy-300">{s.when}</p>
                    </div>
                  </div>
                ))}
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-gold-400" />
                  <div>
                    <p className="font-semibold text-white">Nürnberg</p>
                    <Link href="/visit" className="text-navy-300 underline-offset-4 hover:text-gold-300 hover:underline">
                      {t.getDirections}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </HeroIn>
        </div>
      </section>

      {/* ───────────── MARQUEE ───────────── */}
      <div className="overflow-hidden border-y border-gold-600/30 bg-gold-gradient py-4 text-navy-950" aria-hidden>
        <div className="flex w-max animate-marquee">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center">
              {t.marquee.map((w) => (
                <span key={w} className="flex items-center gap-8 px-8 font-display text-xl italic sm:text-2xl">
                  {w} <Sparkles className="h-4 w-4 not-italic opacity-60" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ───────────── ANNOUNCEMENTS ───────────── */}
      {announcements.length > 0 && (
        <section className="section pt-16">
          <div className="grid gap-4 md:grid-cols-2">
            {announcements.slice(0, 2).map((a) => (
              <Reveal key={a.id}>
                <div className="flex h-full gap-4 rounded-3xl border border-gold-200 bg-gold-50/70 p-6">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gold-gradient text-navy-950">
                    <Megaphone className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-700">{t.announcement}</p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-navy-900">{a.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-navy-600">{a.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* ───────────── WELCOME ───────────── */}
      <section className="section grid grid-cols-1 items-center gap-16 py-24 lg:grid-cols-2 lg:py-32">
        <Reveal className="relative order-2 lg:order-1">
          <div className="relative mr-10 overflow-hidden rounded-4xl shadow-lift sm:mr-20">
            <Photo
              src={content?.welcome_image_url || stockImages.congregation}
              alt={t.photoAlt}
              width={800}
              height={1000}
              sizes="(min-width: 1024px) 600px, 100vw"
              className="aspect-[4/5] w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-10 right-0 w-1/2 overflow-hidden rounded-3xl border-[6px] border-white shadow-lift">
            <Photo src={stockImages.fellowship} alt="" width={600} height={600} sizes="(min-width: 1024px) 300px, 50vw" className="aspect-square w-full object-cover" />
          </div>
          <div className="absolute -left-4 top-10 flex items-center gap-3 rounded-2xl bg-white p-4 pr-6 shadow-lift sm:-left-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gold-gradient text-navy-950">
              <Heart className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-lg font-semibold leading-tight text-navy-900">{t.globalFamily}</p>
              <p className="text-xs font-medium text-navy-400">Christ Embassy · LoveWorld</p>
            </div>
          </div>
        </Reveal>

        <div className="order-1 lg:order-2">
          <Reveal>
            <span className="eyebrow">{t.whoWeAre}</span>
            <h2 className="container-heading mt-4">
              {t.familyLead} <em className="text-gold-600">{t.familyAccent}</em> {t.familyEnd}
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-navy-500">{welcome}</p>
          </Reveal>
          <div className="mt-10 space-y-5">
            {t.pillars.map((p, i) => {
              const Icon = pillarIcons[i];
              return (
                <Reveal key={p.title} delay={0.1 * i}>
                  <div className="flex gap-5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy-900 text-gold-400 shadow-soft">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-navy-900">{p.title}</h3>
                      <p className="mt-1 text-navy-500">{p.text}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
          <Reveal delay={0.3}>
            <Button href="/about" variant="secondary" className="mt-10">
              {t.discoverStory} <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
            </Button>
          </Reveal>
        </div>
      </section>

      {/* ───────────── MEMORY VERSE ───────────── */}
      <section className="grain relative isolate overflow-hidden bg-navy-950 py-28 text-center text-white sm:py-36">
        <HeroGlow />
        <div className="section relative max-w-4xl">
          <Reveal>
            <Quote className="mx-auto h-12 w-12 text-gold-500/80" />
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.3em] text-gold-400">{t.memoryVerse}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <blockquote className="mt-8 text-balance font-display text-3xl font-light italic leading-snug sm:text-4xl lg:text-5xl">
              {lang === "de" ? "„" : "“"}
              {verseText}
              {lang === "de" ? "“" : "”"}
            </blockquote>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-8 inline-flex items-center gap-3 font-semibold tracking-wide text-gold-400">
              <span className="h-px w-10 bg-gold-500/60" />
              {verseRef}
              <span className="h-px w-10 bg-gold-500/60" />
            </p>
          </Reveal>
        </div>
      </section>

      {/* ───────────── FIRST VISIT ───────────── */}
      <section className="dot-grid relative py-24 lg:py-32">
        <div className="section">
          <SectionHeading eyebrow={t.firstSunday} title={t.firstTitle} description={t.firstDescription} />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {t.steps.map((s, i) => {
              const Icon = stepIcons[i];
              const step = String(i + 1).padStart(2, "0");
              return (
                <Reveal key={step} delay={0.1 * i}>
                  <div className="group relative h-full overflow-hidden rounded-4xl border border-navy-100/70 bg-white p-8 shadow-card transition-all duration-500 hover:-translate-y-2 hover:shadow-lift">
                    <span className="absolute -right-2 -top-6 font-display text-[7rem] font-bold leading-none text-navy-50 transition-colors duration-500 group-hover:text-gold-100">
                      {step}
                    </span>
                    <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-800 transition-all duration-500 group-hover:bg-gold-gradient group-hover:text-navy-950">
                      <Icon className="h-6 w-6" />
                    </span>
                    <h3 className="relative mt-8 font-display text-2xl font-semibold text-navy-900">{s.title}</h3>
                    <p className="relative mt-3 leading-relaxed text-navy-500">{s.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
          <Reveal className="mt-12 flex flex-wrap justify-center gap-4">
            <Button href="/new-here" variant="secondary">
              {t.whatToExpect} <ArrowRight className="h-4 w-4" />
            </Button>
            <Button href="/visit" variant="light">
              <MapPin className="h-4 w-4" /> {t.locationTimes}
            </Button>
          </Reveal>
        </div>
      </section>

      {/* ───────────── EVENTS ───────────── */}
      <section className="bg-cream py-24 lg:py-32">
        <div className="section">
          <div className="mb-14 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <Reveal>
              <span className="eyebrow">{t.stayInvolved}</span>
              <h2 className="container-heading mt-4">{t.upcoming}</h2>
            </Reveal>
            <Reveal>
              <Link href="/events" className="group inline-flex items-center gap-2 font-semibold text-navy-800 hover:text-gold-600">
                {t.viewAllEvents}
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </Reveal>
          </div>
          <div className={upcoming.length >= 3 ? "grid grid-cols-1 gap-6 md:grid-cols-3" : "grid grid-cols-1 gap-6 md:grid-cols-2"}>
            {upcoming.map((e, i) => (
              <Reveal key={e.id} delay={0.1 * i}>
                <Link
                  href="/events"
                  className="group flex h-full flex-col overflow-hidden rounded-4xl bg-white shadow-card transition-all duration-500 hover:-translate-y-2 hover:shadow-lift"
                >
                  <div className="relative h-56 overflow-hidden bg-navy-gradient">
                    {e.poster_url ? (
                      <Photo src={e.poster_url} alt="" fill sizes="(min-width: 768px) 400px, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                    ) : (
                      <>
                        <HeroGlow />
                        <CalendarDays className="absolute bottom-6 right-6 h-20 w-20 text-white/10" />
                      </>
                    )}
                    <div className="absolute left-5 top-5 flex flex-col items-center rounded-2xl bg-white px-4 py-2.5 text-center shadow-lift">
                      <span className="font-display text-2xl font-semibold leading-none text-navy-900">{formatBerlin(e.start, { day: "2-digit" }, lang)}</span>
                      <span className="mt-1 text-[10px] font-bold uppercase tracking-widest text-gold-600">{formatBerlin(e.start, { month: "short" }, lang)}</span>
                    </div>
                    {e.recurring && (
                      <span className="absolute right-5 top-5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/20 backdrop-blur">
                        {t.everyWeek}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-7">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">
                      {formatBerlin(e.start, { weekday: "long" }, lang)} · {formatBerlin(e.start, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }, lang)}
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-navy-900">{e.title}</h3>
                    {e.description && <p className="mt-2 line-clamp-2 text-navy-500">{e.description}</p>}
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-navy-800 group-hover:text-gold-600">
                      {t.learnMore} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── WATCH + RHAPSODY ───────────── */}
      <section className="section grid grid-cols-1 gap-6 py-24 lg:grid-cols-5 lg:py-32">
        <Reveal className="lg:col-span-3">
          <Link
            href="/watch"
            className="group relative isolate flex min-h-[26rem] flex-col justify-end overflow-hidden rounded-4xl bg-navy-950 p-8 text-white shadow-lift sm:p-10"
          >
            <Photo
              src={stockImages.praise}
              alt=""
              fill
              sizes="(min-width: 1024px) 740px, 100vw"
              className="-z-20 object-cover opacity-70 transition-transform duration-1000 group-hover:scale-105"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-navy-950/60 to-transparent" />
            <span className="absolute right-8 top-8 flex h-20 w-20 items-center justify-center rounded-full bg-white/10 backdrop-blur-md ring-1 ring-white/20 transition-all duration-500 group-hover:scale-110 group-hover:bg-gold-500 group-hover:text-navy-950">
              <PlayCircle className="h-9 w-9" />
            </span>
            {isLive ? (
              <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-red-600 px-3 py-1 text-xs font-bold uppercase tracking-wider">
                <span className="h-2 w-2 animate-pulse rounded-full bg-white" /> {t.liveNow}
              </span>
            ) : (
              <span className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-gold-400">{t.watchOnline}</span>
            )}
            <h3 className="max-w-md font-display text-4xl font-semibold leading-tight sm:text-5xl">{t.watchHeading}</h3>
            <p className="mt-4 max-w-md text-navy-200">{t.watchText}</p>
          </Link>
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-2">
          <Link
            href="/rhapsody"
            className="group relative isolate flex h-full min-h-[26rem] flex-col overflow-hidden rounded-4xl bg-cream p-8 shadow-card transition-all duration-500 hover:shadow-lift sm:p-10"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-gold-400">
                <BookOpen className="h-5 w-5" />
              </span>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-navy-400">
                {formatBerlin(rhapsody?.entry_date ? new Date(rhapsody.entry_date) : new Date(), { day: "numeric", month: "short", year: "numeric" }, lang)}
              </span>
            </div>
            <p className="mt-8 text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">{t.todaysRhapsody}</p>
            <h3 className="mt-3 font-display text-3xl font-semibold leading-tight text-navy-900">{localized(rhapsody, "title", lang) || rhapsodyFallback.title}</h3>
            <p className="mt-2 line-clamp-2 text-sm font-semibold text-navy-500">{rhapsody ? localized(rhapsody, "scripture_reference", lang) : rhapsodyFallback.scripture}</p>
            <p className="mt-4 line-clamp-3 leading-relaxed text-navy-500">{localized(rhapsody, "body", lang) || rhapsodyFallback.body}</p>
            <span className="mt-auto inline-flex items-center gap-1.5 pt-6 font-semibold text-navy-900 group-hover:text-gold-600">
              {t.readDevotional} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </Reveal>
      </section>

      {/* ───────────── MINISTRIES ───────────── */}
      <section className="grain relative isolate overflow-hidden bg-navy-950 py-24 text-white lg:py-32">
        <HeroGlow />
        <div className="section relative">
          <div className="mb-14 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <Reveal className="max-w-2xl">
              <span className="eyebrow text-gold-400">{t.getInvolved}</span>
              <h2 className="container-heading mt-4 text-white">{t.placeForYou}</h2>
              <p className="mt-5 text-lg text-navy-200">{t.ministriesText}</p>
            </Reveal>
            <Reveal>
              <Button href="/ministries" variant="outline">
                {t.exploreMinistries} <ArrowRight className="h-4 w-4" />
              </Button>
            </Reveal>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ministryList.map((m, i) => (
              <Reveal key={m.id} delay={0.08 * i}>
                <Link
                  href="/ministries"
                  className="group relative flex h-80 flex-col justify-end overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-6 transition-all duration-500 hover:-translate-y-2 hover:border-gold-500/40"
                >
                  {m.image_url && (
                    <>
                      <Photo
                        src={m.image_url}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
                        className="object-cover opacity-50 transition-all duration-700 group-hover:scale-105 group-hover:opacity-70"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/50 to-transparent" />
                    </>
                  )}
                  <span className="absolute left-6 top-6 font-display text-5xl font-semibold text-white/10 transition-colors group-hover:text-gold-500/40">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="relative">
                    <h3 className="font-display text-2xl font-semibold">{m.name}</h3>
                    {m.description && <p className="mt-2 line-clamp-2 text-sm text-navy-200">{m.description}</p>}
                    <span className="mt-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-all group-hover:bg-gold-500 group-hover:text-navy-950">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── TESTIMONIES (only once real ones are published) ───────────── */}
      {testimonies.length > 0 && (
        <section className="section py-24 lg:py-32">
          <SectionHeading eyebrow={t.testimonies} title={t.testimoniesTitle} description={t.testimoniesText} />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {testimonies.map((tm, i) => (
              <Reveal key={tm.id} delay={0.1 * i}>
                <figure
                  className={
                    i === 1
                      ? "relative flex h-full flex-col rounded-4xl bg-navy-900 p-8 text-white shadow-lift md:-translate-y-6"
                      : "relative flex h-full flex-col rounded-4xl border border-navy-100/70 bg-white p-8 shadow-card"
                  }
                >
                  <Quote className={i === 1 ? "h-10 w-10 text-gold-400" : "h-10 w-10 text-gold-500"} />
                  <blockquote className={`mt-6 flex-1 font-display text-xl leading-relaxed ${i === 1 ? "text-white" : "text-navy-800"}`}>
                    &ldquo;{tm.content}&rdquo;
                  </blockquote>
                  <figcaption className="mt-8 flex items-center gap-3">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-full font-semibold ${
                        i === 1 ? "bg-gold-gradient text-navy-950" : "bg-navy-50 text-navy-800"
                      }`}
                    >
                      {tm.author_name.charAt(0)}
                    </span>
                    <span className={`font-semibold ${i === 1 ? "text-white" : "text-navy-900"}`}>{tm.author_name}</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-14 text-center">
            <Button href="/testimonies" variant="light">
              {t.moreTestimonies} <ArrowRight className="h-4 w-4" />
            </Button>
          </Reveal>
        </section>
      )}

      {/* ───────────── PRAYER + GIVE ───────────── */}
      <section className={`section grid grid-cols-1 gap-6 pb-24 md:grid-cols-2 lg:pb-32 ${testimonies.length > 0 ? "" : "pt-24 lg:pt-32"}`}>
        {t.cards.map((card, i) => {
          const Icon = i === 0 ? HandHeart : Heart;
          return (
            <Reveal key={card.title} delay={0.1 * i}>
              <Link
                href={i === 0 ? "/prayer" : "/give"}
                className="group flex h-full flex-col rounded-4xl border border-navy-100/70 bg-gradient-to-br from-white to-cream p-10 shadow-card transition-all duration-500 hover:-translate-y-1 hover:shadow-lift"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-gradient text-navy-950 shadow-glow">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-8 font-display text-3xl font-semibold text-navy-900">{card.title}</h3>
                <p className="mt-3 max-w-md leading-relaxed text-navy-500">{card.text}</p>
                <span className="mt-8 inline-flex items-center gap-2 font-semibold text-navy-900 group-hover:text-gold-600">
                  {card.cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          );
        })}
      </section>

      {/* ───────────── FINAL CTA ───────────── */}
      <section className="grain relative isolate overflow-hidden bg-navy-950 py-28 text-center text-white sm:py-36">
        <Photo src={stockImages.sanctuary} alt="" fill sizes="100vw" className="-z-20 object-cover opacity-30" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-950/60 via-navy-950/80 to-navy-950" />
        <HeroGlow />
        <div className="section relative max-w-3xl">
          <Reveal>
            <span className="eyebrow text-gold-400">{t.meetYou}</span>
            <h2 className="mt-6 text-balance font-display text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              {t.seatLead} <span className="text-gold-shine italic">{t.seatAccent}</span>
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg text-navy-200">{t.seatText}</p>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Button href="/new-here" size="lg" variant="primary">
                {t.planMyVisit} <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
              </Button>
              <Button href="/visit" size="lg" variant="outline">
                <MapPin className="h-4 w-4" /> {t.directions}
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
