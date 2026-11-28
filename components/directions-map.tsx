"use client";

import { MapPin, Navigation } from "lucide-react";
import { ConsentPrompt, useEmbedConsent } from "@/components/consent-embed";
import { useLang } from "@/lib/i18n/client";
import { common } from "@/lib/i18n/common";
import { cn } from "@/lib/utils";

/**
 * The church's location. Google Maps only loads after the visitor agrees;
 * the directions button works either way. Directions have no start point,
 * so Google Maps starts from the visitor's location.
 */
export default function DirectionsMap({
  src,
  href,
  address,
  className,
}: {
  src: string;
  href: string;
  address?: string;
  className?: string;
}) {
  const t = common(useLang()).embed;
  const { allowed, allow } = useEmbedConsent("google-maps");

  const directions = (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.directionsLabel}
      className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-3 text-sm font-semibold text-white shadow-lift transition-transform hover:-translate-y-0.5"
    >
      <Navigation className="h-4 w-4 text-gold-400" /> {t.directions}
    </a>
  );

  return (
    <div className={cn("relative overflow-hidden rounded-4xl border border-navy-100/70", className)}>
      {allowed ? (
        <>
          <iframe
            title={t.mapFrameTitle}
            src={src}
            className="pointer-events-none absolute inset-0 h-full w-full grayscale-[30%]"
            tabIndex={-1}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          {/* The whole map opens directions. */}
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.directionsLabel}
            className="group absolute inset-0 flex items-end justify-center p-5 transition-colors hover:bg-navy-950/10"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-3 text-sm font-semibold text-white shadow-lift transition-transform group-hover:-translate-y-0.5">
              <Navigation className="h-4 w-4 text-gold-400" /> {t.directions}
            </span>
          </a>
        </>
      ) : (
        <div className="dot-grid absolute inset-0 flex flex-col items-center justify-center gap-4 bg-cream p-4">
          <span className="flex items-center gap-2 text-sm font-medium text-navy-600">
            <MapPin className="h-4 w-4 text-gold-600" /> {address}
          </span>
          <ConsentPrompt kind="google-maps" onAllow={allow} />
          {directions}
        </div>
      )}
    </div>
  );
}
