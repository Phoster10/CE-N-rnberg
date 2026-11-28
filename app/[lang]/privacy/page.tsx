import PageHero from "@/components/page-hero";
import ResetEmbedConsent from "@/components/reset-embed-consent";
import { getSiteSettings } from "@/lib/data";
import { parsePhones, siteConfig } from "@/lib/site-config";
import { pageLang, type LangPageProps } from "@/lib/i18n";
import { common } from "@/lib/i18n/common";

type Section = { id: string; title: string; body: string[]; resetButton?: boolean };

/*
 * NOTE FOR THE CHURCH: this policy describes how the website actually works, but
 * it has not been checked by a lawyer. Please have it reviewed, in particular the
 * supervisory authority and whether church-specific data protection rules apply.
 */

function content(lang: "en" | "de", contact: { address: string; email: string; phones: string }) {
  const en = {
    meta: "Privacy Policy",
    eyebrow: "Your Data",
    title: "Privacy policy",
    subtitle: "What we collect on this website, why, and the choices you have.",
    updated: "Last updated: November 2026",
    contents: "Contents",
    sections: [
      {
        id: "controller",
        title: "1. Who is responsible",
        body: [
          `Christ Embassy Nürnberg, ${contact.address}. Email: ${contact.email}. Phone: ${contact.phones}.`,
          "If you have any question about your data, or want to use one of your rights listed below, write to us at the email address above.",
        ],
      },
      {
        id: "overview",
        title: "2. Overview",
        body: [
          "You can read this website without telling us who you are. We only receive personal data when you send us something, such as a message or a prayer request.",
          "We do not use analytics, advertising or tracking tools, and we do not sell or pass on your data for marketing.",
        ],
      },
      {
        id: "hosting",
        title: "3. Hosting and server logs",
        body: [
          "The website is hosted by Vercel Inc., 340 S Lemon Ave #4133, Walnut, CA 91789, USA. When you open a page, your browser automatically sends technical data, such as your IP address, the page requested, the time, and your browser type. This is needed to deliver the website and keep it secure (Art. 6(1)(f) GDPR). Vercel is certified under the EU-U.S. Data Privacy Framework.",
          "Fonts are served from our own website, and photos come from our own server or our storage provider (section 4), so opening a page does not connect your browser to Google Fonts or other image services.",
        ],
      },
      {
        id: "database",
        title: "4. Where submissions are stored",
        body: [
          "Messages, prayer requests and the photos we upload are stored by Supabase Inc., 970 Toa Payoh North #07-04, Singapore 318992. Supabase processes this data only on our behalf, under a data processing agreement and the EU Standard Contractual Clauses. Only our authorised church administrators can read it.",
        ],
      },
      {
        id: "contact",
        title: "5. Contact form",
        body: [
          "When you send us a message we store your name, email address, message and the time it was sent, so that we can reply (Art. 6(1)(b) and (f) GDPR).",
          "We delete messages once your enquiry has been dealt with, unless we need to keep them for a legal reason.",
        ],
      },
      {
        id: "prayer",
        title: "6. Prayer requests",
        body: [
          "A prayer request can reveal your religious beliefs and sometimes information about your health. This is a special category of personal data, so we only store it with your explicit consent, which you give with the checkbox on the form (Art. 9(2)(a) and Art. 6(1)(a) GDPR).",
          "We store what you write, plus your name and email address if you choose to give them. Your request is read only by our prayer team and administrators.",
          "You can withdraw your consent at any time by writing to us. We will then delete your request. Withdrawing does not affect what happened before.",
        ],
      },
      {
        id: "prayer-wall",
        title: "7. Prayer wall",
        body: [
          "If you tick “Also share it on the prayer wall”, we may publish your request on our public prayer wall after reading it. We may shorten it or remove details that could identify you or others. It appears as “Anonymous”, or with your first name if you ticked that option. Your email address is never published.",
          "The prayer wall can be seen by anyone. Ask us at any time and we will remove your request from it.",
          "When someone presses “I prayed”, we only increase a counter. We do not record who pressed it. To stop the button being pressed twice, your browser remembers which requests you prayed for, in its local storage on your device. This is never sent to us.",
        ],
      },
      {
        id: "maps",
        title: "8. Google Maps",
        body: [
          "Our maps are provided by Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland. The map only loads after you click “Show map”. Your browser then connects to Google, which receives data such as your IP address and may set cookies. Data may be transferred to Google LLC in the USA, which is certified under the EU-U.S. Data Privacy Framework.",
          "The legal basis is your consent (Art. 6(1)(a) GDPR and § 25(1) TDDDG). If you tick “Always allow”, your browser remembers this choice in its local storage. You can withdraw it at any time with the button below.",
          "The “Tap for directions” button simply opens Google Maps in a new tab. Google's privacy policy applies there.",
        ],
        resetButton: true,
      },
      {
        id: "video",
        title: "9. Facebook live video",
        body: [
          "During live services we can show the Facebook Live player on our Watch page. It is provided by Meta Platforms Ireland Ltd., Merrion Road, Dublin 4, Ireland, and only loads after you click “Play here”. Meta then receives data such as your IP address and may set cookies. The legal basis is your consent (Art. 6(1)(a) GDPR and § 25(1) TDDDG), which you can withdraw with the button in section 8.",
        ],
      },
      {
        id: "links",
        title: "10. Links to other services",
        body: [
          "Links to Zoom, Facebook, YouTube, Instagram and Google Calendar only take you to those services when you click them. Their own privacy policies apply there.",
          "“Add to calendar” either opens Google Calendar or downloads a calendar file that your device opens. The file is created in your browser; we do not receive anything.",
        ],
      },
      {
        id: "storage",
        title: "11. Cookies and local storage",
        body: [
          "We set one cookie, “lang”, when you switch language, so the website opens in your language next time. It holds only “en” or “de” and lasts one year. It is needed for the feature you asked for (§ 25(2) TDDDG).",
          "Your browser's local storage may hold your “Always allow” choices for maps and videos, and which prayer wall requests you prayed for. Administrators who sign in also receive login cookies. Visitors do not.",
        ],
      },
      {
        id: "rights",
        title: "12. Your rights",
        body: [
          "You have the right to access your data (Art. 15 GDPR), to have it corrected (Art. 16), deleted (Art. 17) or restricted (Art. 18), to receive it in a portable format (Art. 20), and to object to processing based on legitimate interests (Art. 21). You can withdraw any consent at any time with effect for the future (Art. 7(3)).",
          "You also have the right to complain to a data protection supervisory authority. In Bavaria this is the Bayerisches Landesamt für Datenschutzaufsicht (BayLDA), Promenade 18, 91522 Ansbach, Germany.",
        ],
      },
      {
        id: "changes",
        title: "13. Changes",
        body: ["We update this policy when the website changes. The current version is always on this page."],
      },
    ] as Section[],
  };

  const de: typeof en = {
    meta: "Datenschutz",
    eyebrow: "Deine Daten",
    title: "Datenschutzerklärung",
    subtitle: "Welche Daten wir auf dieser Website erheben, warum, und welche Wahl du hast.",
    updated: "Stand: November 2026",
    contents: "Inhalt",
    sections: [
      {
        id: "controller",
        title: "1. Verantwortlicher",
        body: [
          `Christ Embassy Nürnberg, ${contact.address}. E-Mail: ${contact.email}. Telefon: ${contact.phones}.`,
          "Wenn du Fragen zu deinen Daten hast oder eines deiner unten genannten Rechte nutzen möchtest, schreib uns an die oben genannte E-Mail-Adresse.",
        ],
      },
      {
        id: "overview",
        title: "2. Überblick",
        body: [
          "Du kannst diese Website nutzen, ohne uns zu sagen, wer du bist. Personenbezogene Daten erhalten wir nur, wenn du uns etwas schickst, zum Beispiel eine Nachricht oder ein Gebetsanliegen.",
          "Wir verwenden keine Analyse-, Werbe- oder Tracking-Werkzeuge und verkaufen deine Daten nicht und geben sie nicht für Werbung weiter.",
        ],
      },
      {
        id: "hosting",
        title: "3. Hosting und Server-Logdateien",
        body: [
          "Die Website wird von Vercel Inc., 340 S Lemon Ave #4133, Walnut, CA 91789, USA, gehostet. Beim Aufruf einer Seite übermittelt dein Browser automatisch technische Daten wie deine IP-Adresse, die aufgerufene Seite, die Uhrzeit und den Browsertyp. Das ist nötig, um die Website auszuliefern und sicher zu betreiben (Art. 6 Abs. 1 lit. f DSGVO). Vercel ist nach dem EU-US Data Privacy Framework zertifiziert.",
          "Schriften liefern wir von unserer eigenen Website aus, und Fotos kommen von unserem Server oder unserem Speicheranbieter (Abschnitt 4). Beim Aufruf einer Seite verbindet sich dein Browser also nicht mit Google Fonts oder anderen Bilddiensten.",
        ],
      },
      {
        id: "database",
        title: "4. Wo Eingaben gespeichert werden",
        body: [
          "Nachrichten, Gebetsanliegen und die von uns hochgeladenen Fotos werden bei Supabase Inc., 970 Toa Payoh North #07-04, Singapur 318992, gespeichert. Supabase verarbeitet diese Daten nur in unserem Auftrag, auf Grundlage eines Auftragsverarbeitungsvertrags und der EU-Standardvertragsklauseln. Lesen können sie nur unsere berechtigten Gemeinde-Administratoren.",
        ],
      },
      {
        id: "contact",
        title: "5. Kontaktformular",
        body: [
          "Wenn du uns eine Nachricht schickst, speichern wir deinen Namen, deine E-Mail-Adresse, deine Nachricht und den Zeitpunkt, damit wir dir antworten können (Art. 6 Abs. 1 lit. b und f DSGVO).",
          "Wir löschen Nachrichten, sobald dein Anliegen erledigt ist, sofern wir sie nicht aus rechtlichen Gründen aufbewahren müssen.",
        ],
      },
      {
        id: "prayer",
        title: "6. Gebetsanliegen",
        body: [
          "Ein Gebetsanliegen kann etwas über deinen Glauben und manchmal über deine Gesundheit verraten. Das sind besondere Kategorien personenbezogener Daten. Wir speichern sie deshalb nur mit deiner ausdrücklichen Einwilligung, die du über das Kästchen im Formular gibst (Art. 9 Abs. 2 lit. a und Art. 6 Abs. 1 lit. a DSGVO).",
          "Wir speichern, was du schreibst, und deinen Namen und deine E-Mail-Adresse, wenn du sie angibst. Dein Anliegen lesen nur unser Gebetsteam und unsere Administratoren.",
          "Du kannst deine Einwilligung jederzeit widerrufen, indem du uns schreibst. Wir löschen dein Anliegen dann. Der Widerruf berührt nicht, was vorher geschehen ist.",
        ],
      },
      {
        id: "prayer-wall",
        title: "7. Gebetswand",
        body: [
          "Wenn du „Auch auf der Gebetswand teilen“ ankreuzt, dürfen wir dein Anliegen nach dem Lesen auf unserer öffentlichen Gebetswand veröffentlichen. Dabei kürzen wir es eventuell oder entfernen Angaben, durch die du oder andere erkannt werden könnten. Es erscheint als „Anonym“ oder mit deinem Vornamen, wenn du das angekreuzt hast. Deine E-Mail-Adresse wird nie veröffentlicht.",
          "Die Gebetswand ist für alle sichtbar. Wenn du uns Bescheid gibst, entfernen wir dein Anliegen jederzeit von dort.",
          "Wenn jemand auf „Ich habe gebetet“ tippt, erhöhen wir nur einen Zähler. Wer getippt hat, speichern wir nicht. Damit niemand doppelt zählt, merkt sich dein Browser im lokalen Speicher auf deinem Gerät, für welche Anliegen du gebetet hast. Diese Information wird nie an uns übertragen.",
        ],
      },
      {
        id: "maps",
        title: "8. Google Maps",
        body: [
          "Unsere Karten stellt die Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland, bereit. Die Karte lädt erst, wenn du auf „Karte anzeigen“ klickst. Dann verbindet sich dein Browser mit Google; Google erhält dabei Daten wie deine IP-Adresse und setzt eventuell Cookies. Daten können an die Google LLC in den USA übermittelt werden, die nach dem EU-US Data Privacy Framework zertifiziert ist.",
          "Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO und § 25 Abs. 1 TDDDG). Wenn du „Immer erlauben“ ankreuzt, speichert dein Browser diese Wahl im lokalen Speicher. Du kannst sie jederzeit mit der Schaltfläche unten widerrufen.",
          "Die Schaltfläche „Tippen für die Route“ öffnet einfach Google Maps in einem neuen Tab. Dort gilt die Datenschutzerklärung von Google.",
        ],
        resetButton: true,
      },
      {
        id: "video",
        title: "9. Facebook-Livestream",
        body: [
          "Während Live-Gottesdiensten können wir auf unserer Seite „Online dabei sein“ den Facebook-Live-Player zeigen. Er wird von der Meta Platforms Ireland Ltd., Merrion Road, Dublin 4, Irland, bereitgestellt und lädt erst, wenn du auf „Hier abspielen“ klickst. Meta erhält dann Daten wie deine IP-Adresse und setzt eventuell Cookies. Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO und § 25 Abs. 1 TDDDG), die du mit der Schaltfläche in Abschnitt 8 widerrufen kannst.",
        ],
      },
      {
        id: "links",
        title: "10. Links zu anderen Diensten",
        body: [
          "Links zu Zoom, Facebook, YouTube, Instagram und Google Kalender führen dich erst beim Anklicken zu diesen Diensten. Dort gelten deren Datenschutzerklärungen.",
          "„In den Kalender“ öffnet entweder Google Kalender oder lädt eine Kalenderdatei herunter, die dein Gerät öffnet. Die Datei entsteht in deinem Browser; wir erhalten dabei nichts.",
        ],
      },
      {
        id: "storage",
        title: "11. Cookies und lokaler Speicher",
        body: [
          "Wir setzen ein Cookie, „lang“, wenn du die Sprache wechselst, damit die Website beim nächsten Mal in deiner Sprache öffnet. Es enthält nur „en“ oder „de“ und gilt ein Jahr. Es ist für die von dir gewünschte Funktion erforderlich (§ 25 Abs. 2 TDDDG).",
          "Im lokalen Speicher deines Browsers können deine „Immer erlauben“-Entscheidungen für Karten und Videos liegen sowie die Gebetswand-Anliegen, für die du gebetet hast. Administratoren, die sich anmelden, erhalten zusätzlich Login-Cookies. Besucher nicht.",
        ],
      },
      {
        id: "rights",
        title: "12. Deine Rechte",
        body: [
          "Du hast das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18), Datenübertragbarkeit (Art. 20) und Widerspruch gegen eine Verarbeitung aufgrund berechtigter Interessen (Art. 21). Eine Einwilligung kannst du jederzeit mit Wirkung für die Zukunft widerrufen (Art. 7 Abs. 3).",
          "Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren. In Bayern ist das das Bayerische Landesamt für Datenschutzaufsicht (BayLDA), Promenade 18, 91522 Ansbach.",
        ],
      },
      {
        id: "changes",
        title: "13. Änderungen",
        body: ["Wir passen diese Erklärung an, wenn sich die Website ändert. Die aktuelle Fassung findest du immer auf dieser Seite."],
      },
    ],
  };

  return lang === "de" ? de : en;
}

export async function generateMetadata(props: LangPageProps) {
  const lang = await pageLang(props);
  return { title: lang === "de" ? "Datenschutz" : "Privacy Policy" };
}

export default async function PrivacyPage(props: LangPageProps) {
  const lang = await pageLang(props);
  const settings = await getSiteSettings();
  const address = `${settings?.address_line1 || siteConfig.address.line1}, ${settings?.address_line2 || siteConfig.address.line2}`;
  const email = settings?.email || siteConfig.email;
  const phones = parsePhones(settings?.phone || siteConfig.phone)
    .map((p) => p.display)
    .join(", ");
  const t = content(lang, { address, email, phones });

  return (
    <>
      <PageHero
        eyebrow={t.eyebrow}
        title={t.title}
        subtitle={t.subtitle}
        crumbs={[{ label: common(lang).home, href: "/" }, { label: t.meta }]}
        breadcrumbLabel={common(lang).breadcrumb}
      />
      <section className="section grid grid-cols-1 gap-12 py-20 lg:grid-cols-12 lg:py-28">
        <nav aria-label={t.contents} className="lg:col-span-4">
          <div className="rounded-3xl bg-cream p-6 lg:sticky lg:top-28">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">{t.contents}</p>
            <ol className="mt-4 space-y-2 text-sm">
              {t.sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-navy-600 hover:text-navy-900 hover:underline">
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-xs text-navy-400">{t.updated}</p>
          </div>
        </nav>
        <article className="max-w-3xl space-y-12 lg:col-span-8">
          {t.sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-28">
              <h2 className="font-display text-2xl font-semibold text-navy-900">{s.title}</h2>
              {s.body.map((p, i) => (
                <p key={i} className="mt-4 leading-relaxed text-navy-600">
                  {p}
                </p>
              ))}
              {s.resetButton && <ResetEmbedConsent />}
            </section>
          ))}
        </article>
      </section>
    </>
  );
}
