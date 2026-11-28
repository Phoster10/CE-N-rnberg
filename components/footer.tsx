import { Youtube, Instagram, Facebook, MapPin, Mail, Phone, Clock, ArrowUpRight } from "lucide-react";
import { Link } from "@/lib/i18n/client";
import { parsePhones, siteConfig } from "@/lib/site-config";
import { localized, type Locale } from "@/lib/i18n";
import { common } from "@/lib/i18n/common";
import { weeklyServices } from "@/lib/schedule";
import { getServiceTimes, getSiteSettings } from "@/lib/data";
import Logo from "@/components/logo";

export default async function Footer({ lang }: { lang: Locale }) {
  const c = common(lang);
  const t = c.footer;
  const [settings, services] = await Promise.all([getSiteSettings(), getServiceTimes()]);

  const tagline = localized(settings, "footer_tagline", lang) || t.tagline;
  const address1 = settings?.address_line1 || siteConfig.address.line1;
  const address2 = settings?.address_line2 || siteConfig.address.line2;
  const email = settings?.email || siteConfig.email;
  const phones = parsePhones(settings?.phone || siteConfig.phone);
  const socials = [
    { icon: Youtube, href: settings?.social_youtube || siteConfig.social.youtube, label: "YouTube" },
    { icon: Instagram, href: settings?.social_instagram || siteConfig.social.instagram, label: "Instagram" },
    { icon: Facebook, href: settings?.social_facebook || siteConfig.social.facebook, label: "Facebook" },
  ];
  const serviceList =
    services.length > 0
      ? services.map((s) => ({ label: s.label, when: `${c.days[s.day_of_week]} · ${s.time.slice(0, 5)}` }))
      : weeklyServices.map((s) => ({
          label: lang === "de" ? s.title_de : s.title,
          when: `${c.days[s.weekday]} · ${String(s.hour).padStart(2, "0")}:00`,
        }));

  return (
    <footer className="grain relative isolate overflow-hidden bg-navy-950 text-navy-200">
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-gold-500/10 blur-[120px]" />

      {/* Big statement row */}
      <div className="section border-b border-white/10 py-16 sm:py-20">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <h2 className="max-w-2xl text-balance font-display text-4xl font-semibold leading-tight text-white sm:text-5xl">
            {t.statementLead} <span className="italic text-gold-400">{t.statementAccent}</span>
          </h2>
          <Link
            href="/new-here"
            className="group inline-flex w-fit items-center gap-3 rounded-full bg-gold-gradient py-2 pl-6 pr-2 font-semibold text-navy-950 shadow-glow transition-transform hover:-translate-y-0.5"
          >
            {t.planYourVisit}
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-950 text-gold-400 transition-transform group-hover:rotate-45">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </div>

      <div className="section grid grid-cols-2 gap-10 py-16 md:grid-cols-12">
        <div className="col-span-2 md:col-span-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 ring-1 ring-gold-400/30">
              <Logo className="h-8 w-8" />
            </span>
            <span className="leading-none">
              <span className="block font-display text-lg font-semibold text-white">Christ Embassy</span>
              <span className="mt-1 block text-[10px] font-semibold tracking-[0.35em] text-gold-400">NÜRNBERG</span>
            </span>
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-navy-300">{tagline}</p>
          <div className="mt-6 flex gap-3">
            {socials.map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-white transition-all hover:-translate-y-0.5 hover:border-gold-500 hover:bg-gold-500 hover:text-navy-950"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        {t.groups.map((g) => (
          <div key={g.title} className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">{g.title}</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {g.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-navy-300 transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="col-span-2 md:col-span-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">{t.joinUs}</h3>
          <ul className="mt-5 space-y-4 text-sm text-navy-300">
            <li className="flex gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              <span className="space-y-1">
                {serviceList.map((s) => (
                  <span key={s.label} className="block">
                    <span className="font-medium text-white">{s.label}</span> — {s.when}
                  </span>
                ))}
              </span>
            </li>
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              <span>
                {address1}
                <br />
                {address2}
              </span>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              <a href={`mailto:${email}`} className="transition-colors hover:text-white">
                {email}
              </a>
            </li>
            {phones.length > 0 && (
              <li className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <span className="space-y-1">
                  {phones.map((p) => (
                    <a key={p.tel} href={`tel:${p.tel}`} className="block transition-colors hover:text-white">
                      {p.display}
                    </a>
                  ))}
                </span>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="section flex flex-col items-center justify-between gap-3 py-6 text-xs text-navy-400 md:flex-row">
          <p>
            © {new Date().getFullYear()} Christ Embassy Nürnberg. {t.rights}
          </p>
          <p className="tracking-[0.2em]">LOVE · REACH · IMPACT</p>
          <div className="flex gap-5">
            <Link href="/impressum" className="text-navy-300 underline-offset-4 hover:text-gold-400 hover:underline">
              {t.impressum}
            </Link>
            <Link href="/privacy" className="text-navy-300 underline-offset-4 hover:text-gold-400 hover:underline">
              {t.privacy}
            </Link>
            <Link href="/admin/login" className="text-navy-500 underline-offset-4 hover:text-gold-400 hover:underline">
              {t.adminLogin}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
