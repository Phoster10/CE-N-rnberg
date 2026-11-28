import { PenLine } from "lucide-react";
import PageHero from "@/components/page-hero";
import PrayerWall from "@/components/prayer-wall";
import { Button } from "@/components/ui/button";
import { getPrayerWall } from "@/lib/data";
import { stockImages } from "@/lib/images";
import { pageLang, type LangPageProps } from "@/lib/i18n";
import { common } from "@/lib/i18n/common";

const en = {
  meta: "Prayer Wall",
  eyebrow: "Bear One Another's Burdens",
  title: "Pray with our church family",
  subtitle: "These requests were shared so that others can pray. Take a moment, pray for someone, and let them know they're not alone.",
  verse: "Bear ye one another's burdens, and so fulfil the law of Christ. — Galatians 6:2",
  share: "Share your own request",
  note: "Every request is read by our team before it appears here. Names are only shown if the person asked for it.",
};

const de: typeof en = {
  meta: "Gebetswand",
  eyebrow: "Einer trage des anderen Last",
  title: "Bete mit unserer Gemeindefamilie",
  subtitle: "Diese Anliegen wurden geteilt, damit andere mitbeten. Nimm dir einen Moment, bete für jemanden und lass ihn wissen, dass er nicht allein ist.",
  verse: "Einer trage des andern Last, so werdet ihr das Gesetz Christi erfüllen. – Galater 6,2",
  share: "Eigenes Anliegen teilen",
  note: "Jedes Anliegen wird von unserem Team gelesen, bevor es hier erscheint. Namen werden nur angezeigt, wenn die Person das wollte.",
};

export async function generateMetadata(props: LangPageProps) {
  const lang = await pageLang(props);
  return { title: (lang === "de" ? de : en).meta };
}

export default async function PrayerWallPage(props: LangPageProps) {
  const lang = await pageLang(props);
  const t = lang === "de" ? de : en;
  const posts = await getPrayerWall();

  return (
    <>
      <PageHero
        eyebrow={t.eyebrow}
        title={t.title}
        subtitle={t.subtitle}
        image={stockImages.congregation}
        crumbs={[{ label: common(lang).home, href: "/" }, { label: t.meta }]}
        breadcrumbLabel={common(lang).breadcrumb}
      />
      <section className="section py-20 lg:py-28">
        <div className="mb-12 flex flex-col items-center justify-between gap-6 rounded-4xl bg-cream p-8 text-center md:flex-row md:text-left">
          <div>
            <p className="font-display text-xl italic text-navy-800">{t.verse}</p>
            <p className="mt-2 text-sm text-navy-500">{t.note}</p>
          </div>
          <Button href="/prayer" variant="secondary" className="shrink-0">
            <PenLine className="h-4 w-4" /> {t.share}
          </Button>
        </div>
        <PrayerWall posts={posts} />
      </section>
    </>
  );
}
