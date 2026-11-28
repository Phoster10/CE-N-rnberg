import { ArrowRight, Compass, Target, HeartHandshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHero, { HeroGlow } from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import Photo from "@/components/photo";
import { getAboutContent } from "@/lib/data";
import { stockImages } from "@/lib/images";
import { localized, pageLang, type LangPageProps } from "@/lib/i18n";
import { common } from "@/lib/i18n/common";

const en = {
  meta: "About Us",
  eyebrow: "Our Story",
  title: "A family of faith in the heart of Nürnberg",
  subtitle: "Rooted in God's Word, alive with His presence, and reaching our city with His love.",
  whoWeAreDefault:
    "Christ Embassy Nürnberg is a dynamic, Christ-centered church committed to winning souls, building believers, and raising leaders through the Word of God. We are part of a global ministry founded by Pastor Chris Oyakhilome, and we are passionate about impacting our city and the nations with God's love.",
  visionDefault: "To reach out with the Gospel of Christ to all nations.",
  missionDefault: "To win souls, build believers, and raise leaders.",
  valuesDefault: "Love, excellence, integrity, faith & service.",
  believeDefault:
    "We believe in the absolute truth of God's Word, in the power of prayer, in the Holy Spirit, and in living a life that reflects Christ.",
  vision: "Our Vision",
  mission: "Our Mission",
  values: "Our Core Values",
  whoWeAre: "Who We Are",
  headingLead: "A dynamic,",
  headingAccent: "Christ-centered",
  headingEnd: "church family",
  planFirstVisit: "Plan Your First Visit",
  bibleAlt: "An open Bible",
  ourFaith: "Our Faith",
  whatWeBelieve: "What we believe",
  question: "Have a question? Talk to us",
};

const de: typeof en = {
  meta: "Über uns",
  eyebrow: "Unsere Geschichte",
  title: "Eine Familie des Glaubens im Herzen Nürnbergs",
  subtitle: "Verwurzelt in Gottes Wort, lebendig in seiner Gegenwart – und mit seiner Liebe für unsere Stadt da.",
  whoWeAreDefault:
    "Christ Embassy Nürnberg ist eine lebendige Gemeinde, in deren Mitte Christus steht. Unser Anliegen ist es, Menschen für Jesus zu gewinnen, Gläubige im Glauben aufzubauen und durch Gottes Wort Leiter hervorzubringen. Wir gehören zu einem weltweiten Dienst, der von Pastor Chris Oyakhilome gegründet wurde, und es ist unsere Leidenschaft, unsere Stadt und die Nationen mit Gottes Liebe zu erreichen.",
  visionDefault: "Das Evangelium von Christus zu allen Nationen zu bringen.",
  missionDefault: "Menschen für Jesus gewinnen, Gläubige aufbauen und Leiter hervorbringen.",
  valuesDefault: "Liebe, Exzellenz, Integrität, Glaube & Dienst.",
  believeDefault:
    "Wir glauben an die absolute Wahrheit des Wortes Gottes, an die Kraft des Gebets, an den Heiligen Geist und an ein Leben, das Christus widerspiegelt.",
  vision: "Unsere Vision",
  mission: "Unser Auftrag",
  values: "Unsere Werte",
  whoWeAre: "Wer wir sind",
  headingLead: "Eine lebendige Gemeindefamilie,",
  headingAccent: "in deren Mitte Christus",
  headingEnd: "steht",
  planFirstVisit: "Ersten Besuch planen",
  bibleAlt: "Eine aufgeschlagene Bibel",
  ourFaith: "Unser Glaube",
  whatWeBelieve: "Was wir glauben",
  question: "Fragen? Sprich uns an",
};

export async function generateMetadata(props: LangPageProps) {
  const lang = await pageLang(props);
  return { title: (lang === "de" ? de : en).meta };
}

export default async function AboutPage(props: LangPageProps) {
  const lang = await pageLang(props);
  const t = lang === "de" ? de : en;
  const content = await getAboutContent();

  const whoWeAre = localized(content, "who_we_are_text", lang) || t.whoWeAreDefault;
  const vision = localized(content, "vision_text", lang) || t.visionDefault;
  const mission = localized(content, "mission_text", lang) || t.missionDefault;
  const values = localized(content, "values_text", lang) || t.valuesDefault;
  const believe = localized(content, "believe_text", lang) || t.believeDefault;

  const valueCards = [
    { icon: Compass, title: t.vision, text: vision },
    { icon: Target, title: t.mission, text: mission },
    { icon: HeartHandshake, title: t.values, text: values },
  ];

  return (
    <>
      <PageHero
        eyebrow={t.eyebrow}
        title={t.title}
        subtitle={t.subtitle}
        image={content?.congregation_image_url || stockImages.congregation}
        crumbs={[{ label: common(lang).home, href: "/" }, { label: t.meta }]}
        breadcrumbLabel={common(lang).breadcrumb}
      />

      <section className="section grid grid-cols-1 gap-16 py-24 lg:grid-cols-2 lg:items-center lg:py-32">
        <Reveal>
          <span className="eyebrow">{t.whoWeAre}</span>
          <h2 className="container-heading mt-4">
            {t.headingLead} <em className="text-gold-600">{t.headingAccent}</em> {t.headingEnd}
          </h2>
          {whoWeAre
            .split("\n")
            .filter(Boolean)
            .map((p, i) => (
              <p key={i} className="mt-6 text-lg leading-relaxed text-navy-500">
                {p}
              </p>
            ))}
          <Button href="/new-here" variant="secondary" className="mt-10">
            {t.planFirstVisit} <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
          </Button>
        </Reveal>
        <Reveal delay={0.15} className="relative">
          <div className="absolute -inset-4 -z-10 rotate-2 rounded-4xl bg-gold-gradient opacity-20" />
          <div className="overflow-hidden rounded-4xl shadow-lift">
            <Photo
              src={content?.portrait_image_url || stockImages.fellowship}
              alt=""
              width={800}
              height={1000}
              sizes="(min-width: 1024px) 600px, 100vw"
              className="aspect-[4/5] w-full object-cover"
            />
          </div>
        </Reveal>
      </section>

      <section className="grain relative isolate overflow-hidden bg-navy-950 py-24 text-white lg:py-32">
        <HeroGlow />
        <div className="section relative grid grid-cols-1 gap-6 md:grid-cols-3">
          {valueCards.map((v, i) => (
            <Reveal key={v.title} delay={0.1 * i}>
              <div className="group h-full rounded-4xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-sm transition-all duration-500 hover:-translate-y-2 hover:border-gold-500/40">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-gradient text-navy-950 shadow-glow">
                  <v.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-8 font-display text-2xl font-semibold">{v.title}</h3>
                <p className="mt-3 text-lg leading-relaxed text-navy-200">{v.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section grid grid-cols-1 gap-16 py-24 lg:grid-cols-2 lg:items-center lg:py-32">
        <Reveal className="order-2 lg:order-1">
          <div className="overflow-hidden rounded-4xl shadow-lift">
            <Photo src={stockImages.bible} alt={t.bibleAlt} width={800} height={600} sizes="(min-width: 1024px) 600px, 100vw" className="aspect-[4/3] w-full object-cover" />
          </div>
        </Reveal>
        <Reveal delay={0.15} className="order-1 lg:order-2">
          <span className="eyebrow">{t.ourFaith}</span>
          <h2 className="container-heading mt-4">{t.whatWeBelieve}</h2>
          <p className="mt-6 text-lg leading-relaxed text-navy-500">{believe}</p>
          <Button href="/contact" variant="light" className="mt-10">
            {t.question}
          </Button>
        </Reveal>
      </section>
    </>
  );
}
