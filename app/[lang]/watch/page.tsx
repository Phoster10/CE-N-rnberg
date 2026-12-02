import { ArrowUpRight, Facebook, PlayCircle, Video, Youtube } from "lucide-react";
import PageHero, { HeroGlow } from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import Photo from "@/components/photo";
import ConsentEmbed from "@/components/consent-embed";
import { Button } from "@/components/ui/button";
import { getWatchOnlineSettings, getSiteSettings } from "@/lib/data";
import { siteConfig } from "@/lib/site-config";
import { stockImages } from "@/lib/images";
import { zoomUrl } from "@/lib/schedule";
import { facebookVideo } from "@/lib/facebook";
import { pageLang, type LangPageProps } from "@/lib/i18n";
import { common } from "@/lib/i18n/common";

const en = {
  meta: "Watch Online",
  eyebrow: "Church Online",
  title: "Worship with us from anywhere",
  subtitle: "Wherever you are in the world, you can be part of what God is doing at Christ Embassy Nürnberg.",
  live: "Live",
  streaming: "We're streaming right now — welcome!",
  liveService: "Live service",
  joinLive: "Join us live",
  times: "Sundays at 10:00 and Wednesdays at 18:00 · Streamed live on Facebook and Zoom",
  watchFacebook: "Watch on Facebook",
  playerTrouble: "Video not playing?",
  joinZoom: "Join on Zoom",
  zoomTitle: "Join us on Zoom",
  zoomText: "Our services are also streamed on Zoom. This opens in a new tab or the Zoom app.",
  zoomButton: "Join Zoom",
  catchUp: "Catch Up",
  missed: "Missed a service?",
  missedText: "Watch past messages and stay connected through our channels.",
  facebookText: "Live services, replays and updates from our church family.",
  youtubeText: "Messages and highlights you can watch on demand, anytime.",
};

const de: typeof en = {
  meta: "Online dabei sein",
  eyebrow: "Gemeinde online",
  title: "Feiere mit uns, wo immer du bist",
  subtitle: "Egal wo auf der Welt du bist – du kannst Teil dessen sein, was Gott bei Christ Embassy Nürnberg tut.",
  live: "Live",
  streaming: "Wir sind gerade live – herzlich willkommen!",
  liveService: "Live-Gottesdienst",
  joinLive: "Sei live dabei",
  times: "Sonntags um 10:00 und mittwochs um 18:00 Uhr · Live auf Facebook und Zoom",
  watchFacebook: "Auf Facebook ansehen",
  playerTrouble: "Video startet nicht?",
  joinZoom: "Über Zoom teilnehmen",
  zoomTitle: "Sei über Zoom dabei",
  zoomText: "Unsere Gottesdienste werden auch über Zoom übertragen. Der Link öffnet sich in einem neuen Tab oder in der Zoom-App.",
  zoomButton: "Zu Zoom",
  catchUp: "Nachholen",
  missed: "Einen Gottesdienst verpasst?",
  missedText: "Sieh dir frühere Predigten an und bleib über unsere Kanäle verbunden.",
  facebookText: "Live-Gottesdienste, Aufzeichnungen und Neuigkeiten aus unserer Gemeindefamilie.",
  youtubeText: "Predigten und Highlights zum Ansehen, wann immer du willst.",
};

export async function generateMetadata(props: LangPageProps) {
  const lang = await pageLang(props);
  return { title: (lang === "de" ? de : en).meta };
}

export default async function WatchOnlinePage(props: LangPageProps) {
  const lang = await pageLang(props);
  const t = lang === "de" ? de : en;
  const [settings, siteSettings] = await Promise.all([getWatchOnlineSettings(), getSiteSettings()]);
  const isLive = settings?.is_live ?? false;
  // We stream on Facebook Live; the admin pastes Facebook's video "Embed" link here.
  // Whatever link was pasted, turn it into Facebook's player URL so the frame isn't refused.
  const fbVideo = facebookVideo(settings?.youtube_embed_url);
  const embedUrl = fbVideo?.embedUrl ?? settings?.youtube_embed_url;
  const zoomLink = settings?.zoom_link || zoomUrl;
  const facebookUrl = siteSettings?.social_facebook || siteConfig.social.facebook;
  const youtubeUrl = siteSettings?.social_youtube || siteConfig.social.youtube;

  return (
    <>
      <PageHero
        eyebrow={t.eyebrow}
        title={t.title}
        subtitle={t.subtitle}
        image={stockImages.praise}
        crumbs={[{ label: common(lang).home, href: "/" }, { label: t.meta }]}
        breadcrumbLabel={common(lang).breadcrumb}
      />

      <section className="section py-24 lg:py-32">
        <Reveal>
          <div className="grain relative isolate overflow-hidden rounded-4xl bg-navy-950 text-white shadow-lift ring-1 ring-navy-900/10">
            {isLive && embedUrl ? (
              <>
                <div className="flex items-center gap-3 border-b border-white/10 px-6 py-4">
                  <span className="inline-flex items-center gap-2 rounded-full bg-red-600 px-3 py-1 text-xs font-bold uppercase tracking-wider">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-white" /> {t.live}
                  </span>
                  <span className="text-sm text-navy-200">{t.streaming}</span>
                </div>
                {/* Facebook's player only loads after the visitor agrees. */}
                <ConsentEmbed
                  kind="facebook"
                  src={embedUrl}
                  title={t.liveService}
                  className="aspect-video min-h-[22rem] w-full sm:min-h-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                />
                {/* If the player can't load (blocked by a browser or the video's settings), people can still watch. */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-6 py-4 text-sm text-navy-200">
                  <span>{t.playerTrouble}</span>
                  <a
                    href={fbVideo?.videoUrl ?? facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 font-semibold text-gold-400 hover:text-gold-300"
                  >
                    <Facebook className="h-4 w-4" /> {t.watchFacebook} <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </>
            ) : (
              <div className="relative flex aspect-video min-h-[22rem] flex-col items-center justify-center gap-5 p-8 text-center">
                <Photo src={stockImages.worship} alt="" fill sizes="(min-width: 1280px) 1216px, 100vw" className="-z-20 object-cover opacity-30" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-navy-950/70 to-navy-950/40" />
                <HeroGlow />
                <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20 backdrop-blur-md">
                  <PlayCircle className="h-12 w-12 text-gold-400" />
                </span>
                <h2 className="font-display text-4xl font-semibold sm:text-5xl">{t.joinLive}</h2>
                <p className="max-w-md text-lg text-navy-200">{t.times}</p>
                <div className="flex flex-wrap justify-center gap-4">
                  <Button href={facebookUrl} target="_blank" rel="noopener noreferrer" variant="primary" size="lg">
                    <Facebook className="h-4 w-4" /> {t.watchFacebook}
                  </Button>
                  <Button href={zoomLink} target="_blank" rel="noopener noreferrer" variant="outline" size="lg">
                    <Video className="h-4 w-4" /> {t.joinZoom}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Reveal>

        {isLive && (
          <Reveal className="mt-6">
            <div className="flex flex-col gap-4 rounded-3xl border border-navy-100/70 bg-white p-6 shadow-card sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy-50 text-navy-800">
                  <Video className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-navy-900">{t.zoomTitle}</p>
                  <p className="text-sm text-navy-500">{t.zoomText}</p>
                </div>
              </div>
              <Button href={zoomLink} target="_blank" rel="noopener noreferrer" variant="secondary" className="shrink-0">
                {t.zoomButton}
              </Button>
            </div>
          </Reveal>
        )}

        <div className="mt-24">
          <Reveal>
            <span className="eyebrow">{t.catchUp}</span>
            <h2 className="container-heading mt-4">{t.missed}</h2>
            <p className="mt-4 max-w-xl text-lg text-navy-500">{t.missedText}</p>
          </Reveal>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {[
              { icon: Facebook, title: "Facebook", text: t.facebookText, href: facebookUrl },
              { icon: Youtube, title: "YouTube", text: t.youtubeText, href: youtubeUrl },
            ].map((c, i) => (
              <Reveal key={c.title} delay={0.1 * i}>
                <a
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full items-center gap-6 rounded-4xl border border-navy-100/70 bg-white p-8 shadow-card transition-all duration-500 hover:-translate-y-1 hover:shadow-lift"
                >
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-navy-900 text-gold-400 transition-colors group-hover:bg-gold-gradient group-hover:text-navy-950">
                    <c.icon className="h-7 w-7" />
                  </span>
                  <div className="flex-1">
                    <h3 className="font-display text-2xl font-semibold text-navy-900">{c.title}</h3>
                    <p className="mt-1 text-navy-500">{c.text}</p>
                  </div>
                  <ArrowUpRight className="h-6 w-6 shrink-0 text-navy-300 transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-gold-500" />
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
