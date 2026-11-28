import { Images } from "lucide-react";
import PageHero from "@/components/page-hero";
import GalleryGrid from "@/components/gallery-grid";
import { getGalleryAlbums, getGalleryItems } from "@/lib/data";
import { stockImages } from "@/lib/images";
import { pageLang, type LangPageProps } from "@/lib/i18n";
import { common } from "@/lib/i18n/common";

const en = {
  meta: "Gallery",
  eyebrow: "Moments",
  title: "Life at Christ Embassy",
  subtitle: "Worship, fellowship and celebration — snapshots from our church family.",
  soon: "Coming soon",
  soonText: "Photos and videos from our services and events will appear here soon.",
};

const de: typeof en = {
  meta: "Galerie",
  eyebrow: "Momente",
  title: "Gemeindeleben bei Christ Embassy",
  subtitle: "Lobpreis, Gemeinschaft und Feiern – Momentaufnahmen aus unserer Gemeindefamilie.",
  soon: "Bald verfügbar",
  soonText: "Hier erscheinen bald Fotos und Videos aus unseren Gottesdiensten und Veranstaltungen.",
};

export async function generateMetadata(props: LangPageProps) {
  const lang = await pageLang(props);
  return { title: (lang === "de" ? de : en).meta };
}

export default async function GalleryPage(props: LangPageProps) {
  const lang = await pageLang(props);
  const t = lang === "de" ? de : en;
  const [items, albums] = await Promise.all([getGalleryItems(), getGalleryAlbums()]);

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
      <section className="section py-24 lg:py-32">
        {items.length > 0 ? (
          <GalleryGrid items={items} albums={albums} />
        ) : (
          <div className="mx-auto flex max-w-md flex-col items-center rounded-4xl border border-dashed border-navy-200 p-12 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-50 text-navy-700">
              <Images className="h-7 w-7" />
            </span>
            <h2 className="mt-6 font-display text-2xl font-semibold text-navy-900">{t.soon}</h2>
            <p className="mt-2 text-navy-500">{t.soonText}</p>
          </div>
        )}
      </section>
    </>
  );
}
