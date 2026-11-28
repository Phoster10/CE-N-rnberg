import { ArrowRight, HandHeart, Lock, Quote, Users } from "lucide-react";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import { Link } from "@/lib/i18n/client";
import PrayerForm from "./prayer-form";
import { stockImages } from "@/lib/images";
import { pageLang, type LangPageProps } from "@/lib/i18n";
import { common } from "@/lib/i18n/common";

const en = {
  meta: "Prayer Request",
  eyebrow: "We're Here for You",
  title: "You don't have to pray alone",
  subtitle: "We believe in the power of prayer, and our prayer team would be honoured to stand with you in faith.",
  verse: "Call unto me, and I will answer thee, and shew thee great and mighty things, which thou knowest not.",
  verseRef: "Jeremiah 33:3",
  points: [
    { title: "Prayed over with faith", text: "Every request is personally received and prayed for by our prayer team." },
    { title: "Kept confidential", text: "Only our prayer team sees your request, unless you choose to share it on the prayer wall." },
    { title: "Pray for one another", text: "On the prayer wall, our church family prays for each other's requests." },
  ],
  wallLink: "Visit the prayer wall",
};

const de: typeof en = {
  meta: "Gebetsanliegen",
  eyebrow: "Wir sind für dich da",
  title: "Du musst nicht allein beten",
  subtitle: "Wir glauben an die Kraft des Gebets – und unser Gebetsteam steht dir gern im Glauben zur Seite.",
  verse: "Rufe mich an, so will ich dir antworten und will dir anzeigen große und gewaltige Dinge, die du nicht weißt.",
  verseRef: "Jeremia 33,3",
  points: [
    { title: "Im Glauben getragen", text: "Jedes Anliegen wird von unserem Gebetsteam persönlich gelesen und im Gebet getragen." },
    { title: "Vertraulich", text: "Nur unser Gebetsteam sieht dein Anliegen – es sei denn, du teilst es auf der Gebetswand." },
    { title: "Füreinander beten", text: "Auf der Gebetswand betet unsere Gemeindefamilie für die Anliegen der anderen." },
  ],
  wallLink: "Zur Gebetswand",
};

const icons = [HandHeart, Lock, Users];

export async function generateMetadata(props: LangPageProps) {
  const lang = await pageLang(props);
  return { title: (lang === "de" ? de : en).meta };
}

export default async function PrayerRequestPage(props: LangPageProps) {
  const lang = await pageLang(props);
  const t = lang === "de" ? de : en;

  return (
    <>
      <PageHero
        eyebrow={t.eyebrow}
        title={t.title}
        subtitle={t.subtitle}
        image={stockImages.bible}
        crumbs={[{ label: common(lang).home, href: "/" }, { label: t.meta }]}
        breadcrumbLabel={common(lang).breadcrumb}
      />
      <section className="section grid grid-cols-1 gap-12 py-24 lg:grid-cols-5 lg:py-32">
        <Reveal className="space-y-8 lg:col-span-2">
          <div className="grain relative isolate overflow-hidden rounded-4xl bg-navy-950 p-8 text-white shadow-lift sm:p-10">
            <div className="absolute -right-16 -top-16 -z-10 h-56 w-56 rounded-full bg-gold-500/25 blur-[80px]" />
            <Quote className="h-10 w-10 text-gold-400" />
            <p className="mt-6 font-display text-2xl font-light italic leading-relaxed">
              {lang === "de" ? "„" : "“"}
              {t.verse}
              {lang === "de" ? "“" : "”"}
            </p>
            <p className="mt-6 text-sm font-semibold text-gold-400">{t.verseRef}</p>
          </div>
          {t.points.map((p, i) => {
            const Icon = icons[i];
            return (
              <div key={p.title} className="flex gap-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy-50 text-navy-800">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold text-navy-900">{p.title}</h3>
                  <p className="mt-1 text-navy-500">{p.text}</p>
                  {i === 2 && (
                    <Link href="/prayer-wall" className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-700 hover:text-gold-600">
                      {t.wallLink} <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-3">
          <PrayerForm />
        </Reveal>
      </section>
    </>
  );
}
