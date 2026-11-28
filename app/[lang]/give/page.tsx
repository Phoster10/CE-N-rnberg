import { Landmark, Heart, ShieldCheck, BookOpen, Users2, Building2, HeartHandshake, ArrowUpRight, Mail } from "lucide-react";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import CopyBankDetails from "@/components/copy-bank-details";
import FaqAccordion from "@/components/faq-accordion";
import { siteConfig } from "@/lib/site-config";
import { getSiteSettings } from "@/lib/data";
import { stockImages } from "@/lib/images";
import { pageLang, type LangPageProps } from "@/lib/i18n";
import { common } from "@/lib/i18n/common";

const en = {
  meta: "Give",
  eyebrow: "Partner With Us",
  title: "Advancing God's Kingdom together",
  subtitle: "“Bring ye all the tithes into the storehouse, that there may be meat in mine house…” — Malachi 3:10",
  ways: "Ways to Give",
  waysTitle: "Simple, secure, generous",
  waysText: "Choose the most convenient way for you to support the work of God.",
  bankTransfer: "Bank Transfer",
  bankText: "Give directly from your bank account",
  accountName: "Account Name",
  bank: "Bank",
  bankSoon: "Our bank details will be listed here soon. Until then, please get in touch and we'll send them to you.",
  contactUs: "Contact us",
  online: "Give Online",
  recommended: "Recommended",
  onlineText: "Quick and secure, from any device",
  verse: "God loves a cheerful giver.",
  verseRef: "2 Corinthians 9:7",
  giveNow: "Give Now",
  onlineSoon: "Online giving is coming soon — please use bank transfer in the meantime.",
  secure: "Secure and encrypted",
  impact: "Your Impact",
  impactTitle: "Where your giving goes",
  impactText: "Your faithful giving supports the vision and mission of Christ Embassy.",
  areas: [
    { title: "Spreading the Gospel", text: "Taking the message of Christ to our city, our nation and the nations." },
    { title: "Building People", text: "Raising and equipping believers to walk in their divine purpose." },
    { title: "Church Operations", text: "Supporting the work and activities of the local church." },
    { title: "Community Impact", text: "Touching lives and making a difference in our community." },
  ],
  questions: "Questions",
  faqTitle: "Frequently asked",
  faqs: [
    { q: "Is my giving secure?", a: "Yes — all online transactions are processed through encrypted, secure payment channels." },
    { q: "Can I give as a first-time visitor?", a: "Of course — giving is always cheerful and never required to attend or participate." },
    { q: "What is the difference between tithes and offerings?", a: "Tithes are the first 10% returned to God; offerings are additional gifts given from the heart." },
    { q: "How is the money used?", a: "Giving supports the Gospel, our people, church operations, and community impact." },
  ],
  thanks: "Thank you for partnering with us and being a part of what God is doing through Christ Embassy Nürnberg.",
};

const de: typeof en = {
  meta: "Spenden",
  eyebrow: "Werde Partner",
  title: "Gemeinsam Gottes Reich voranbringen",
  subtitle: "„Bringt aber die Zehnten ganz in mein Kornhaus, auf dass in meinem Hause Speise sei…“ – Maleachi 3,10",
  ways: "So kannst du geben",
  waysTitle: "Einfach, sicher, großzügig",
  waysText: "Wähle den Weg, der für dich am bequemsten ist, um Gottes Werk zu unterstützen.",
  bankTransfer: "Überweisung",
  bankText: "Direkt von deinem Bankkonto",
  accountName: "Kontoinhaber",
  bank: "Bank",
  bankSoon: "Unsere Bankverbindung steht hier bald. Bis dahin schreib uns gern – wir schicken sie dir zu.",
  contactUs: "Kontakt aufnehmen",
  online: "Online spenden",
  recommended: "Empfohlen",
  onlineText: "Schnell und sicher, von jedem Gerät",
  verse: "Einen fröhlichen Geber hat Gott lieb.",
  verseRef: "2. Korinther 9,7",
  giveNow: "Jetzt spenden",
  onlineSoon: "Online-Spenden sind bald möglich – nutze bis dahin bitte die Überweisung.",
  secure: "Sicher und verschlüsselt",
  impact: "Was du bewirkst",
  impactTitle: "Wohin deine Spende geht",
  impactText: "Deine treue Unterstützung trägt die Vision und den Auftrag von Christ Embassy.",
  areas: [
    { title: "Das Evangelium verbreiten", text: "Die Botschaft von Christus in unsere Stadt, unser Land und zu den Nationen bringen." },
    { title: "Menschen aufbauen", text: "Gläubige stärken und ausrüsten, ihre göttliche Bestimmung zu leben." },
    { title: "Gemeindearbeit", text: "Die Arbeit und die Angebote der Gemeinde vor Ort unterstützen." },
    { title: "Für unsere Stadt", text: "Leben berühren und in unserem Umfeld etwas bewegen." },
  ],
  questions: "Fragen",
  faqTitle: "Häufige Fragen",
  faqs: [
    { q: "Ist meine Spende sicher?", a: "Ja – alle Online-Zahlungen laufen über verschlüsselte, sichere Zahlungswege." },
    { q: "Kann ich auch als Gast spenden?", a: "Natürlich – Geben geschieht immer freiwillig und ist nie Voraussetzung, um dabei zu sein." },
    { q: "Was ist der Unterschied zwischen Zehnten und Opfer?", a: "Der Zehnte sind die ersten 10 %, die wir Gott zurückgeben; Opfer sind zusätzliche Gaben von Herzen." },
    { q: "Wofür wird das Geld verwendet?", a: "Spenden unterstützen die Verbreitung des Evangeliums, unsere Mitglieder, die Gemeindearbeit und unser Engagement vor Ort." },
  ],
  thanks: "Danke, dass du uns unterstützt und Teil dessen bist, was Gott durch Christ Embassy Nürnberg tut.",
};

const areaIcons = [BookOpen, Users2, Building2, HeartHandshake];

export async function generateMetadata(props: LangPageProps) {
  const lang = await pageLang(props);
  return { title: (lang === "de" ? de : en).meta };
}

export default async function GivePage(props: LangPageProps) {
  const lang = await pageLang(props);
  const t = lang === "de" ? de : en;
  const settings = await getSiteSettings();

  const bank = {
    accountName: settings?.bank_account_name || siteConfig.name,
    iban: settings?.bank_iban?.trim() || "",
    bic: settings?.bank_bic?.trim() || "",
    bank: settings?.bank_name?.trim() || "",
  };
  // Bank details only show once a real IBAN has been saved in Site Settings.
  const hasBankDetails = bank.iban.length > 0;
  const giveUrl = settings?.give_url || siteConfig.giveUrl;
  const hasOnlineGiving = giveUrl && giveUrl !== "#";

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
        <Reveal className="mx-auto mb-14 max-w-2xl text-center">
          <span className="eyebrow">{t.ways}</span>
          <h2 className="container-heading mt-4">{t.waysTitle}</h2>
          <p className="mt-5 text-lg text-navy-500">{t.waysText}</p>
        </Reveal>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-4xl border border-navy-100/70 bg-white p-8 shadow-card sm:p-10">
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-900 text-gold-400">
                  <Landmark className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="font-display text-2xl font-semibold text-navy-900">{t.bankTransfer}</h3>
                  <p className="text-sm text-navy-500">{t.bankText}</p>
                </div>
              </div>
              {hasBankDetails ? (
                <>
                  <dl className="mt-8 divide-y divide-navy-50 rounded-2xl bg-navy-50/50 px-5">
                    <Row label={t.accountName} value={bank.accountName} />
                    <Row label="IBAN" value={bank.iban} mono />
                    {bank.bic && <Row label="BIC" value={bank.bic} mono />}
                    {bank.bank && <Row label={t.bank} value={bank.bank} />}
                  </dl>
                  <CopyBankDetails accountName={bank.accountName} iban={bank.iban} bic={bank.bic} bank={bank.bank} />
                </>
              ) : (
                <div className="mt-8 rounded-2xl bg-navy-50/50 p-6">
                  <p className="text-navy-600">{t.bankSoon}</p>
                  <Button href="/contact" variant="light" className="mt-5">
                    <Mail className="h-4 w-4" /> {t.contactUs}
                  </Button>
                </div>
              )}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="grain relative isolate flex h-full flex-col overflow-hidden rounded-4xl bg-navy-950 p-8 text-white shadow-lift sm:p-10">
              <div className="absolute -right-20 -top-20 -z-10 h-72 w-72 rounded-full bg-gold-500/25 blur-[90px]" />
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-gradient text-navy-950 shadow-glow">
                  <Heart className="h-6 w-6" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-2xl font-semibold">{t.online}</h3>
                    {hasOnlineGiving && (
                      <span className="rounded-full bg-gold-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-300">
                        {t.recommended}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-navy-300">{t.onlineText}</p>
                </div>
              </div>
              <blockquote className="mt-10 flex-1 font-display text-3xl font-light italic leading-snug">
                {lang === "de" ? "„" : "“"}
                {t.verse}
                {lang === "de" ? "“" : "”"}
                <span className="mt-3 block font-sans text-sm font-semibold not-italic text-gold-400">{t.verseRef}</span>
              </blockquote>
              {hasOnlineGiving ? (
                <Button href={giveUrl} target="_blank" rel="noopener noreferrer" size="lg" className="mt-10 w-full">
                  {t.giveNow} <ArrowUpRight className="h-4 w-4" />
                </Button>
              ) : (
                <p className="mt-10 rounded-2xl bg-white/5 p-4 text-center text-sm text-navy-200 ring-1 ring-white/10">{t.onlineSoon}</p>
              )}
              {hasOnlineGiving && (
                <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-navy-300">
                  <ShieldCheck className="h-3.5 w-3.5" /> {t.secure}
                </p>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-cream py-24 lg:py-32">
        <div className="section grid grid-cols-1 gap-16 lg:grid-cols-2">
          <Reveal>
            <span className="eyebrow">{t.impact}</span>
            <h2 className="container-heading mt-4">{t.impactTitle}</h2>
            <p className="mt-5 text-lg text-navy-500">{t.impactText}</p>
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {t.areas.map((a, i) => {
                const Icon = areaIcons[i];
                return (
                  <div key={a.title} className="rounded-3xl bg-white p-6 shadow-card">
                    <Icon className="h-6 w-6 text-gold-600" />
                    <p className="mt-4 font-display text-lg font-semibold text-navy-900">{a.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-navy-500">{a.text}</p>
                  </div>
                );
              })}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <span className="eyebrow">{t.questions}</span>
            <h2 className="container-heading mt-4">{t.faqTitle}</h2>
            <FaqAccordion faqs={t.faqs} />
            <p className="mt-8 text-navy-500">{t.thanks}</p>
          </Reveal>
        </div>
      </section>
    </>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex flex-wrap justify-between gap-2 py-3.5 text-sm">
      <dt className="text-navy-400">{label}</dt>
      <dd className={mono ? "font-mono font-semibold tracking-wide text-navy-900" : "font-semibold text-navy-900"}>{value}</dd>
    </div>
  );
}
