"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarPlus, ChevronDown, Download } from "lucide-react";
import { useLang } from "@/lib/i18n/client";
import { common } from "@/lib/i18n/common";
import { googleCalendarUrl, weeklyToEntry, type CalendarEntry, type WeeklyEntry } from "@/lib/calendar";
import { cn } from "@/lib/utils";

/** A button that adds one or more events to Google Calendar or any calendar app via an .ics file. */
export default function AddToCalendar({
  entries,
  weekly,
  ics,
  dark = false,
  className,
}: {
  /** Fixed entries, or a function run when the menu opens (client components only). */
  entries?: CalendarEntry[] | (() => CalendarEntry[]);
  /** Weekly services, worked out from the next date when the menu opens. */
  weekly?: WeeklyEntry[];
  /** Query for /api/calendar that serves the same entries as a calendar file. */
  ics: string;
  dark?: boolean;
  className?: string;
}) {
  const lang = useLang();
  const t = common(lang).calendar;
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<CalendarEntry[]>([]);
  const [upward, setUpward] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    if (!open) {
      // Open upwards when the button is too close to the bottom of the screen.
      const rect = ref.current?.getBoundingClientRect();
      setUpward(Boolean(rect && window.innerHeight - rect.bottom < 280 && rect.top > 280));
      const fixed = typeof entries === "function" ? entries() : entries ?? [];
      setList([...fixed, ...(weekly ?? []).map((w) => weeklyToEntry(w))]);
    }
    setOpen((o) => !o);
  };

  const itemClass = "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-navy-800 transition-colors hover:bg-navy-50";

  return (
    <div ref={ref} className={cn("relative inline-block", className)}>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-haspopup="menu"
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition-colors",
          dark ? "border-white/25 text-white hover:bg-white/10" : "border-navy-200 text-navy-900 hover:bg-navy-50"
        )}
      >
        <CalendarPlus className="h-4 w-4" /> {t.add}
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div role="menu" className={cn(
            "absolute left-0 z-30 w-64 animate-menu-in rounded-2xl border border-navy-100 bg-white p-1.5 shadow-lift",
            upward ? "bottom-full mb-2" : "top-full mt-2"
          )}>
          {list.map((e) => (
            <a key={e.start + e.title} role="menuitem" href={googleCalendarUrl(e)} target="_blank" rel="noopener noreferrer" className={itemClass} onClick={() => setOpen(false)}>
              <CalendarPlus className="h-4 w-4 shrink-0 text-gold-600" />
              {t.google}
              {list.length > 1 && e.label && <span className="ml-auto text-xs text-navy-400">{e.label}</span>}
            </a>
          ))}
          {/* A real address without `download`: Safari then offers to add it to Calendar. */}
          <a
            role="menuitem"
            href={`/api/calendar?${ics}&lang=${lang}`}
            className={itemClass}
            onClick={() => setOpen(false)}
          >
            <Download className="h-4 w-4 shrink-0 text-gold-600" />
            {t.ics}
            {list.length > 1 && <span className="ml-auto text-xs text-navy-400">{t.allTimes}</span>}
          </a>
        </div>
      )}
    </div>
  );
}
