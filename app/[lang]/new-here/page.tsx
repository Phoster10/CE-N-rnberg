import { ArrowRight, Baby, Clock, Coffee, MapPin, Music, Shirt } from "lucide-react";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import Photo from "@/components/photo";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/card";
import FaqAccordion from "@/components/faq-accordion";
import { getNewHereContent, getSiteSettings } from "@/lib/data";
import { stockImages } from "@/lib/images";
import { localized, pageLang, type LangPageProps } from "@/lib/i18n";
import { common } from "@/lib/i18n/common";

const en = {
  meta: "New Here?",
  crumb: "New Here",
  eyebrow: "Welcome Home",
  title: "We can't wait to meet you",
  subtitle: "Whether you're exploring faith or looking for a church home, here's everything you need for your first visit.",
  expect: "What to Expect",
  expectTitle: "Your first visit, made easy",
  questions: "Questions",
  headingDefault: "What should I wear?",
  faqs: [
    { q: "What should I wear?", a: "Come as you are! Smart casual is common, but there's no dress code — we're just glad you're here." },
    { q: "What happens during the service?", a: "Expect worship, prayer, an inspiring message from the Word, and a warm welcome from our church family." },
    { q: "Is there children's ministry?", a: "Yes — our Children's Ministry team cares for kids of all ages during the service." },
    { q: "How long is the service?", a: "Services typically run for about an hour and a half." },
    { q: "Can I come if I'm not a Christian?", a: "Absolutely. Everyone is welcome, wherever you are on your journey of faith." },
  ],
  highlights: [
    { title: "Warm welcome", text: "Friendly faces at the door to greet you and help you settle in." },
    { title: "Vibrant worship", text: "Joyful praise and heartfelt worship in God's presence." },
    { title: "About 90 minutes", text: "Worship, prayer and a practical, life-giving message." },
    { title: "Kids are covered", text: "A safe, fun children's church for every age." },
    { title: "Come as you are", text: "No dress code — just come and be yourself." },
    { title: "Easy to reach", text: "Close to public transport, with free parking nearby." },
  ],
  planVisit: "Plan your visit",
  planText: "Find our service times, address and the easiest way to get to us. We'll save you a seat!",
  timesDirections: "Times & directions",
  ask: "Ask a question",
};

const de: typeof en = {
  meta: "Neu hier?",
  crumb: "Neu hier",
  eyebrow: "Willkommen",
  title: "Wir freuen uns darauf, dich kennenzulernen",
  subtitle: "Ob du den Glauben gerade erst entdeckst oder eine Gemeinde suchst, in der du zu Hause bist – hier findest du alles für deinen ersten Besuch.",
  expect: "Was dich erwartet",
  expectTitle: "Dein erster Besuch – ganz einfach",
  questions: "Fragen",
  headingDefault: "Was soll ich anziehen?",
  faqs: [
    { q: "Was soll ich anziehen?", a: "Komm, wie du bist! Viele kommen leger-schick, aber es gibt keinen Dresscode – wir freuen uns einfach, dass du da bist." },
    { q: "Wie läuft der Gottesdienst ab?", a: "Dich erwarten Lobpreis, Gebet, eine inspirierende Botschaft aus Gottes Wort und ein herzlicher Empfang durch unsere Gemeindefamilie." },
    { q: "Gibt es ein Kinderprogramm?", a: "Ja – unser Kinderteam kümmert sich während des Gottesdienstes um Kinder jeden Alters." },
    { q: "Wie lange dauert der Gottesdienst?", a: "Ein Gottesdienst dauert meist etwa anderthalb Stunden." },
    { q: "Darf ich kommen, auch wenn ich kein Christ bin?", a: "Auf jeden Fall. Jeder ist willkommen, egal wo du auf deinem Glaubensweg stehst." },
  ],
  highlights: [
    { title: "Herzlicher Empfang", text: "Freundliche Gesichter an der Tür, die dich begrüßen und dir helfen, anzukommen." },
    { title: "Lebendiger Lobpreis", text: "Fröhlicher Lobpreis und Anbetung von Herzen in Gottes Gegenwart." },
    { title: "Etwa 90 Minuten", text: "Lobpreis, Gebet und eine praktische Botschaft, die Leben schenkt." },
    { title: "Für Kinder ist gesorgt", text: "Ein sicherer, fröhlicher Kindergottesdienst für jedes Alter." },
    { title: "Komm, wie du bist", text: "Kein Dresscode – komm einfach und sei du selbst." },
    { title: "Gut erreichbar", text: "Nah an öffentlichen Verkehrsmitteln, mit kostenlosen Parkplätzen in der Nähe." },
  ],
  planVisit: "Plane deinen Besuch",
  planText: "Hier findest du unsere Gottesdienstzeiten, die Adresse und den einfachsten Weg zu uns. Wir halten dir einen Platz frei!",
  timesDirections: "Zeiten & Anfahrt",
  ask: "Frage stellen",
};

const icons = [Coffee, Music, Clock, Baby, Shirt, MapPin];

export async function generateMetadata(props: LangPageProps) {
  const lang = await pageLang(props);
  return { title: (lang === "de" ? de : en).meta };
}

export default async function NewHerePage(props: LangPageProps) {
  const lang = await pageLang(props);
  const t = lang === "de" ? de : en;
  const [content, settings] = await Promise.all([getNewHereContent(), getSiteSettings()]);
  const heading = localized(content, "heading", lang) || t.headingDefault;
  // The admin note is written in one language, so it only replaces the English subtitle.
  const subtitle = (lang === "en" && settings?.new_here_note) || t.subtitle;

  return (
    <>
      <PageHero
        eyebrow={t.eyebrow}
        title={t.title}
        subtitle={subtitle}
        image={content?.image_url || stockImages.fellowship}
        crumbs={[{ label: common(lang).home, href: "/" }, { label: t.crumb }]}
        breadcrumbLabel={common(lang).breadcrumb}
      />

      <section className="dot-grid py-24 lg:py-32">
        <div className="section">
          <SectionHeading eyebrow={t.expect} title={t.expectTitle} />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {t.highlights.map((h, i) => {
              const Icon = icons[i];
              return (
                <Reveal key={h.title} delay={0.05 * i}>
                  <div className="group flex h-full gap-5 rounded-3xl border border-navy-100/70 bg-white p-7 shadow-card transition-all duration-500 hover:-translate-y-1 hover:shadow-lift">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy-50 text-navy-800 transition-colors duration-500 group-hover:bg-gold-gradient group-hover:text-navy-950">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-navy-900">{h.title}</h3>
                      <p className="mt-1 text-navy-500">{h.text}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section grid grid-cols-1 gap-16 pb-24 lg:grid-cols-2 lg:items-start lg:pb-32">
        <Reveal>
          <span className="eyebrow">{t.questions}</span>
          <h2 className="container-heading mt-4">{heading}</h2>
          <FaqAccordion faqs={t.faqs} />
        </Reveal>

        <Reveal delay={0.1} className="lg:sticky lg:top-28">
          <div className="overflow-hidden rounded-4xl bg-navy-950 text-white shadow-lift">
            <Photo
              src={content?.image_url || stockImages.congregation}
              alt=""
              width={800}
              height={512}
              sizes="(min-width: 1024px) 600px, 100vw"
              className="h-64 w-full object-cover"
            />
            <div className="p-8 sm:p-10">
              <h3 className="font-display text-3xl font-semibold">{t.planVisit}</h3>
              <p className="mt-3 text-navy-200">{t.planText}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href="/visit" variant="primary">
                  {t.timesDirections} <ArrowRight className="h-4 w-4" />
                </Button>
                <Button href="/contact" variant="outline">
                  {t.ask}
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
