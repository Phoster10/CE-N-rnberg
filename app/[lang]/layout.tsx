import type { Metadata, Viewport } from "next";
import "../globals.css";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { siteConfig } from "@/lib/site-config";
import { fontClasses } from "@/lib/fonts";
import { notFound } from "next/navigation";
import { asLocale, locales, type Locale } from "@/lib/i18n";
import { LangProvider } from "@/lib/i18n/client";

// Public pages are served from cache and rebuilt in the background at most once
// a minute. Saving in the admin dashboard refreshes them immediately.
export const revalidate = 60;

// Both languages are built ahead of time. Any other language is a 404 (checked
// below). Not using dynamicParams = false: with it, clearing the cache after an
// admin save made every German page fail with a 404.
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: "#0a1230",
};

const meta = {
  en: {
    tagline: siteConfig.tagline,
    description: siteConfig.description,
    skip: "Skip to content",
  },
  de: {
    tagline: "Ein Ort der Liebe, des Glaubens & der Gegenwart Gottes",
    description:
      "Christ Embassy Nürnberg ist eine lebendige Gemeinde, in deren Mitte Christus steht. Wir wollen Menschen für Jesus gewinnen, Gläubige aufbauen und durch Gottes Wort Leiter hervorbringen.",
    skip: "Zum Inhalt springen",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = asLocale((await params).lang);
  const m = meta[lang];
  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: `${siteConfig.name} | ${m.tagline}`, template: `%s | ${siteConfig.name}` },
    description: m.description,
    keywords: ["Christ Embassy", "Nürnberg", "Nuremberg", "church", "Kirche", "Gemeinde", "LoveWorld", "Pastor Chris"],
    openGraph: {
      title: siteConfig.name,
      description: m.description,
      url: lang === "de" ? `${siteConfig.url}/de` : siteConfig.url,
      siteName: siteConfig.name,
      locale: lang === "de" ? "de_DE" : "en_US",
      type: "website",
    },
    twitter: { card: "summary_large_image", title: siteConfig.name, description: m.description },
    robots: { index: true, follow: true },
  };
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{ children: React.ReactNode; params: Promise<{ lang: string }> }>) {
  const raw = (await params).lang;
  if (!locales.includes(raw as Locale)) notFound();
  const lang = asLocale(raw);

  return (
    <html lang={lang} className={fontClasses}>
      <body className="flex min-h-screen flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:m-4 focus:rounded-lg focus:bg-navy-900 focus:px-4 focus:py-2 focus:text-white"
        >
          {meta[lang].skip}
        </a>
        <LangProvider lang={lang}>
          <Navbar />
          {/* Above the footer, so menus near the bottom of a page are not hidden under it. */}
          <main id="main-content" className="relative z-10 flex-1">
            {children}
          </main>
          <Footer lang={lang} />
        </LangProvider>
      </body>
    </html>
  );
}
