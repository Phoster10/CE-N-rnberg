"use client";

import { createContext, useContext } from "react";
import NextLink from "next/link";
import type { ComponentProps } from "react";
import { localeHref, type Locale } from "@/lib/i18n";

const LangContext = createContext<Locale>("en");

export function LangProvider({ lang, children }: { lang: Locale; children: React.ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

/** next/link that keeps visitors in the language they're reading. */
export function Link({ href, ...props }: ComponentProps<typeof NextLink>) {
  const lang = useLang();
  return <NextLink href={typeof href === "string" ? localeHref(lang, href) : href} {...props} />;
}
