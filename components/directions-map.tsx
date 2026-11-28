import { Navigation } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A map of the church where clicking anywhere opens Google Maps directions.
 * The directions link has no start point, so Google Maps uses the visitor's location.
 */
export default function DirectionsMap({ src, href, className }: { src: string; href: string; className?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-4xl border border-navy-100/70", className)}>
      <iframe
        title="Christ Embassy Nürnberg location map"
        src={src}
        className="pointer-events-none absolute inset-0 h-full w-full grayscale-[30%]"
        tabIndex={-1}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Get directions to Christ Embassy Nürnberg (opens Google Maps)"
        className="group absolute inset-0 flex items-end justify-center p-5 transition-colors hover:bg-navy-950/10"
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-3 text-sm font-semibold text-white shadow-lift transition-transform group-hover:-translate-y-0.5">
          <Navigation className="h-4 w-4 text-gold-400" /> Tap for directions
        </span>
      </a>
    </div>
  );
}
