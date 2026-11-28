"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Link, useLang } from "@/lib/i18n/client";
import { common } from "@/lib/i18n/common";
import { cn } from "@/lib/utils";

export type EmbedKind = "google-maps" | "facebook";
const storageKey = (kind: EmbedKind) => `consent:${kind}`;
/** All embed choices a visitor can make, so the privacy page can reset them. */
export const EMBED_KINDS: EmbedKind[] = ["google-maps", "facebook"];

/** Whether the visitor allowed this provider, kept per browser. */
export function useEmbedConsent(kind: EmbedKind) {
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    try {
      if (localStorage.getItem(storageKey(kind)) === "1") setAllowed(true);
    } catch {
      // Storage blocked: ask every time.
    }
  }, [kind]);

  const allow = (remember: boolean) => {
    setAllowed(true);
    if (!remember) return;
    try {
      localStorage.setItem(storageKey(kind), "1");
    } catch {
      // Storage blocked: allowed for this page view only.
    }
  };
  return { allowed, allow };
}

export function clearEmbedConsent() {
  for (const kind of EMBED_KINDS) {
    try {
      localStorage.removeItem(storageKey(kind));
    } catch {
      // Nothing stored.
    }
  }
}

/**
 * Shows what will load and only contacts the provider after the visitor agrees.
 * Before that, nothing from Google or Facebook is requested.
 */
export function ConsentPrompt({
  kind,
  onAllow,
  dark = false,
  className,
}: {
  kind: EmbedKind;
  onAllow: (remember: boolean) => void;
  dark?: boolean;
  className?: string;
}) {
  const t = common(useLang()).embed;
  const [remember, setRemember] = useState(false);
  const isMap = kind === "google-maps";

  return (
    <div
      className={cn(
        "max-w-sm rounded-3xl p-5 text-center shadow-lift sm:p-6",
        dark ? "bg-navy-950/80 text-white ring-1 ring-white/15 backdrop-blur" : "bg-white/95 text-navy-900 backdrop-blur",
        className
      )}
    >
      <ShieldCheck className={cn("mx-auto h-6 w-6", dark ? "text-gold-400" : "text-gold-600")} />
      <p className={cn("mt-3 text-sm leading-relaxed", dark ? "text-navy-200" : "text-navy-600")}>
        {isMap ? t.mapText : t.videoText}{" "}
        <Link href="/privacy" className="font-semibold underline underline-offset-2">
          {t.privacyLink}
        </Link>
      </p>
      <button
        type="button"
        onClick={() => onAllow(remember)}
        className="mt-4 inline-flex items-center justify-center rounded-full bg-gold-gradient px-5 py-2.5 text-sm font-semibold text-navy-950 shadow-glow transition-transform hover:-translate-y-0.5"
      >
        {isMap ? t.loadMap : t.loadVideo}
      </button>
      <label className={cn("mt-3 flex cursor-pointer items-center justify-center gap-2 text-xs", dark ? "text-navy-300" : "text-navy-500")}>
        <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-gold-500" />
        {t.remember}
      </label>
    </div>
  );
}

/** An iframe from a third party that only loads after consent. */
export default function ConsentEmbed({
  kind,
  src,
  title,
  allow,
  className,
}: {
  kind: EmbedKind;
  src: string;
  title: string;
  allow?: string;
  className?: string;
}) {
  const { allowed, allow: grant } = useEmbedConsent(kind);

  return (
    <div className={cn("relative", className)}>
      {allowed ? (
        <iframe src={src} title={title} className="absolute inset-0 h-full w-full" allow={allow} allowFullScreen />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center p-4">
          <ConsentPrompt kind={kind} onAllow={grant} dark />
        </div>
      )}
    </div>
  );
}
