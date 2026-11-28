import PageHero from "@/components/page-hero";
import { Link } from "@/lib/i18n/client";
import { getSiteSettings } from "@/lib/data";
import { legal, parsePhones, siteConfig } from "@/lib/site-config";
import { pageLang, type LangPageProps } from "@/lib/i18n";
import { common } from "@/lib/i18n/common";

const en = {
  meta: "Legal Notice",
  eyebrow: "Impressum",
  title: "Legal notice",
  subtitle: "Information about the provider of this website, as required by German law.",
  provider: "Provider (§ 5 DDG)",
  representedBy: "Represented by",
  register: "Register entry",
  contact: "Contact",
  phone: "Phone",
  email: "Email",
  vat: "VAT ID",
  responsible: "Responsible for the content (§ 18(2) MStV)",
  liabilityTitle: "Liability for content and links",
  liability: [
    "We create the content of this website with care, but cannot guarantee that it is complete, correct and up to date at all times. If you notice a mistake, please let us know and we will correct it.",
    "Our website links to websites of other providers. We have no influence over their content, and the respective provider is responsible for it. If we become aware of unlawful content on a linked website, we will remove the link.",
  ],
  photosTitle: "Photos",
  photos: "Unless they show our own church, photos on this website are from Unsplash (unsplash.com) and are used under the Unsplash licence.",
  privacy: "How we handle your data is explained in our",
  privacyLink: "privacy policy",
};

const de: typeof en = {
  meta: "Impressum",
  eyebrow: "Impressum",
  title: "Impressum",
  subtitle: "Angaben zum Anbieter dieser Website.",
  provider: "Angaben gemäß § 5 DDG",
  representedBy: "Vertreten durch",
  register: "Registereintrag",
  contact: "Kontakt",
  phone: "Telefon",
  email: "E-Mail",
  vat: "Umsatzsteuer-ID",
  responsible: "Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV",
  liabilityTitle: "Haftung für Inhalte und Links",
  liability: [
    "Wir erstellen die Inhalte dieser Website mit Sorgfalt, können aber nicht garantieren, dass sie jederzeit vollständig, richtig und aktuell sind. Wenn dir ein Fehler auffällt, sag uns bitte Bescheid – wir korrigieren ihn.",
    "Unsere Website enthält Links zu Websites anderer Anbieter. Auf deren Inhalte haben wir keinen Einfluss; dafür ist der jeweilige Anbieter verantwortlich. Werden uns rechtswidrige Inhalte auf einer verlinkten Seite bekannt, entfernen wir den Link.",
  ],
  photosTitle: "Bildnachweis",
  photos: "Soweit sie nicht unsere eigene Gemeinde zeigen, stammen die Fotos auf dieser Website von Unsplash (unsplash.com) und werden unter der Unsplash-Lizenz verwendet.",
  privacy: "Wie wir mit deinen Daten umgehen, erklärt unsere",
  privacyLink: "Datenschutzerklärung",
};

export async function generateMetadata(props: LangPageProps) {
  const lang = await pageLang(props);
  return { title: (lang === "de" ? de : en).meta };
}

export default async function ImpressumPage(props: LangPageProps) {
  const lang = await pageLang(props);
  const t = lang === "de" ? de : en;
  const settings = await getSiteSettings();
  const line1 = settings?.address_line1 || siteConfig.address.line1;
  const line2 = settings?.address_line2 || siteConfig.address.line2;
  const email = settings?.email || siteConfig.email;
  const phones = parsePhones(settings?.phone || siteConfig.phone);
  const name = legal.legalName || siteConfig.name;

  const Block = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <section>
      <h2 className="font-display text-2xl font-semibold text-navy-900">{title}</h2>
      <div className="mt-3 leading-relaxed text-navy-600">{children}</div>
    </section>
  );

  return (
    <>
      <PageHero
        eyebrow={t.eyebrow}
        title={t.title}
        subtitle={t.subtitle}
        crumbs={[{ label: common(lang).home, href: "/" }, { label: t.meta }]}
        breadcrumbLabel={common(lang).breadcrumb}
      />
      <section className="section py-20 lg:py-28">
        <div className="max-w-3xl space-y-12">
          <Block title={t.provider}>
            <p>
              {name}
              <br />
              {line1}
              <br />
              {line2}
            </p>
            {legal.representedBy && (
              <p className="mt-4">
                <span className="font-semibold text-navy-800">{t.representedBy}:</span> {legal.representedBy}
              </p>
            )}
            {legal.register && (
              <p className="mt-2">
                <span className="font-semibold text-navy-800">{t.register}:</span> {legal.register}
              </p>
            )}
          </Block>

          <Block title={t.contact}>
            {phones.length > 0 && (
              <p>
                {t.phone}:{" "}
                {phones.map((p, i) => (
                  <span key={p.tel}>
                    {i > 0 && ", "}
                    <a href={`tel:${p.tel}`} className="hover:text-gold-600">
                      {p.display}
                    </a>
                  </span>
                ))}
              </p>
            )}
            <p>
              {t.email}:{" "}
              <a href={`mailto:${email}`} className="hover:text-gold-600">
                {email}
              </a>
            </p>
            {legal.vatId && (
              <p className="mt-2">
                {t.vat}: {legal.vatId}
              </p>
            )}
          </Block>

          {legal.contentResponsible && (
            <Block title={t.responsible}>
              <p>
                {legal.contentResponsible}
                <br />
                {line1}, {line2}
              </p>
            </Block>
          )}

          <Block title={t.liabilityTitle}>
            {t.liability.map((p, i) => (
              <p key={i} className={i ? "mt-4" : undefined}>
                {p}
              </p>
            ))}
          </Block>

          <Block title={t.photosTitle}>
            <p>{t.photos}</p>
          </Block>

          <p className="text-navy-500">
            {t.privacy}{" "}
            <Link href="/privacy" className="font-medium text-navy-800 underline underline-offset-2">
              {t.privacyLink}
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
