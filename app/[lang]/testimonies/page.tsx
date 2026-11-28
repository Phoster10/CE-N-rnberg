import { ArrowRight, Quote, Sparkles } from "lucide-react";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { getTestimonies } from "@/lib/data";
import { stockImages } from "@/lib/images";
import { pageLang, type LangPageProps } from "@/lib/i18n";
import { common } from "@/lib/i18n/common";

const en = {
  meta: "Testimonies",
  eyebrow: "Stories of Grace",
  title: "What God has done",
  subtitle: "Healing, provision, restoration — real stories from real people in our church family.",
  empty: "Testimonies are on their way",
  emptyText: "We're collecting stories from our church family. Yours could be one of the first.",
  share: "Has God done something for you?",
  shareText: "We'd love to celebrate with you. Share your testimony with us.",
  shareButton: "Share your testimony",
};

const de: typeof en = {
  meta: "Zeugnisse",
  eyebrow: "Geschichten der Gnade",
  title: "Was Gott getan hat",
  subtitle: "Heilung, Versorgung, Wiederherstellung – echte Geschichten von echten Menschen aus unserer Gemeindefamilie.",
  empty: "Die ersten Zeugnisse folgen bald",
  emptyText: "Wir sammeln gerade Geschichten aus unserer Gemeindefamilie. Deine könnte eine der ersten sein.",
  share: "Hat Gott etwas in deinem Leben getan?",
  shareText: "Wir würden uns freuen, mit dir zu feiern. Teile dein Zeugnis mit uns.",
  shareButton: "Zeugnis teilen",
};

export async function generateMetadata(props: LangPageProps) {
  const lang = await pageLang(props);
  return { title: (lang === "de" ? de : en).meta };
}

export default async function TestimoniesPage(props: LangPageProps) {
  const lang = await pageLang(props);
  const t = lang === "de" ? de : en;
  const list = await getTestimonies();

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
        {list.length === 0 ? (
          <div className="mx-auto flex max-w-md flex-col items-center rounded-4xl border border-dashed border-navy-200 p-12 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-50 text-navy-700">
              <Sparkles className="h-7 w-7" />
            </span>
            <h2 className="mt-6 font-display text-2xl font-semibold text-navy-900">{t.empty}</h2>
            <p className="mt-2 text-navy-500">{t.emptyText}</p>
          </div>
        ) : (
          <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
            {list.map((tm, i) => (
              <Reveal key={tm.id} delay={0.05 * (i % 3)} className="mb-6 break-inside-avoid">
                <figure className={i % 4 === 1 ? "rounded-4xl bg-navy-900 p-8 text-white shadow-lift" : "rounded-4xl border border-navy-100/70 bg-white p-8 shadow-card"}>
                  <Quote className={i % 4 === 1 ? "h-9 w-9 text-gold-400" : "h-9 w-9 text-gold-500"} />
                  <blockquote className={`mt-5 font-display text-xl leading-relaxed ${i % 4 === 1 ? "text-white" : "text-navy-800"}`}>
                    &ldquo;{tm.content}&rdquo;
                  </blockquote>
                  <figcaption className="mt-7 flex items-center gap-3">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-full font-semibold ${
                        i % 4 === 1 ? "bg-gold-gradient text-navy-950" : "bg-navy-50 text-navy-800"
                      }`}
                    >
                      {tm.author_name.charAt(0)}
                    </span>
                    <span className={`font-semibold ${i % 4 === 1 ? "text-white" : "text-navy-900"}`}>{tm.author_name}</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        )}

        <Reveal className="mt-16">
          <div className="flex flex-col items-center justify-between gap-6 rounded-4xl bg-cream p-10 text-center md:flex-row md:text-left">
            <div>
              <h2 className="font-display text-3xl font-semibold text-navy-900">{t.share}</h2>
              <p className="mt-2 text-navy-500">{t.shareText}</p>
            </div>
            <Button href="/contact" variant="secondary" size="lg">
              {t.shareButton} <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </Reveal>
      </section>
    </>
  );
}
