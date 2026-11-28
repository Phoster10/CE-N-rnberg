import { MapPin, Mail, Phone, Youtube, Instagram, Facebook } from "lucide-react";
import DirectionsMap from "@/components/directions-map";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import ContactForm from "./contact-form";
import { parsePhones, siteConfig } from "@/lib/site-config";
import { getSiteSettings } from "@/lib/data";
import { stockImages } from "@/lib/images";
import { pageLang, type LangPageProps } from "@/lib/i18n";
import { common } from "@/lib/i18n/common";

const en = {
  meta: "Contact Us",
  eyebrow: "Get in Touch",
  title: "We'd love to hear from you",
  subtitle: "Questions, ideas, or just want to say hello? Send us a message and we'll get back to you soon.",
  visit: "Visit",
  call: "Call",
  email: "Email",
};

const de: typeof en = {
  meta: "Kontakt",
  eyebrow: "Schreib uns",
  title: "Wir freuen uns, von dir zu hören",
  subtitle: "Fragen, Ideen oder einfach Hallo sagen? Schick uns eine Nachricht – wir melden uns bald bei dir.",
  visit: "Adresse",
  call: "Anrufen",
  email: "E-Mail",
};

export async function generateMetadata(props: LangPageProps) {
  const lang = await pageLang(props);
  return { title: (lang === "de" ? de : en).meta };
}

export default async function ContactPage(props: LangPageProps) {
  const lang = await pageLang(props);
  const t = lang === "de" ? de : en;
  const settings = await getSiteSettings();

  const phones = parsePhones(settings?.phone || siteConfig.phone);
  const email = settings?.email || siteConfig.email;
  const address1 = settings?.address_line1 || siteConfig.address.line1;
  const address2 = settings?.address_line2 || siteConfig.address.line2;
  const mapSrc = settings?.map_embed_src || siteConfig.mapEmbedSrc;
  const directionsUrl = settings?.map_directions_url || siteConfig.mapDirectionsUrl;
  const socials = [
    { icon: Youtube, label: "YouTube", href: settings?.social_youtube || siteConfig.social.youtube },
    { icon: Instagram, label: "Instagram", href: settings?.social_instagram || siteConfig.social.instagram },
    { icon: Facebook, label: "Facebook", href: settings?.social_facebook || siteConfig.social.facebook },
  ];

  const details = [
    { icon: MapPin, title: t.visit, content: <>{address1}<br />{address2}</> },
    ...(phones.length > 0
      ? [
          {
            icon: Phone,
            title: t.call,
            content: (
              <>
                {phones.map((p) => (
                  <a key={p.tel} href={`tel:${p.tel}`} className="block hover:text-gold-600">
                    {p.display}
                  </a>
                ))}
              </>
            ),
          },
        ]
      : []),
    { icon: Mail, title: t.email, content: <a href={`mailto:${email}`} className="break-all hover:text-gold-600">{email}</a> },
  ];

  return (
    <>
      <PageHero
        eyebrow={t.eyebrow}
        title={t.title}
        subtitle={t.subtitle}
        image={stockImages.sanctuary}
        crumbs={[{ label: common(lang).home, href: "/" }, { label: t.meta }]}
        breadcrumbLabel={common(lang).breadcrumb}
      />
      <section className="section grid grid-cols-1 gap-12 py-24 lg:grid-cols-5 lg:py-32">
        <Reveal className="space-y-8 lg:col-span-2">
          <div className="space-y-6">
            {details.map((d) => (
              <div key={d.title} className="flex gap-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy-900 text-gold-400">
                  <d.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">{d.title}</p>
                  <div className="mt-1 text-lg text-navy-700">{d.content}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            {socials.map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-navy-100 text-navy-700 transition-all hover:-translate-y-0.5 hover:border-navy-900 hover:bg-navy-900 hover:text-white"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
          <DirectionsMap src={mapSrc} href={directionsUrl} address={address1} className="h-[26rem] shadow-card" />
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-3">
          <ContactForm />
        </Reveal>
      </section>
    </>
  );
}
