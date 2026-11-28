"use client";

import { useEffect, useMemo, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Check, HandHeart, PenLine, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n/client";
import { dateLocale } from "@/lib/i18n";
import type { PrayerWallPost } from "@/types/database";
import { cn } from "@/lib/utils";

const text = {
  en: {
    all: "All requests",
    answered: "Answered",
    anonymous: "Anonymous",
    pray: "I prayed",
    prayed: "You prayed",
    count: (n: number) => (n === 1 ? "1 person prayed" : `${n} people prayed`),
    none: "Be the first to pray",
    answeredBadge: "Prayer answered",
    emptyTitle: "The prayer wall is quiet right now",
    emptyText: "Share a request and, once we've read it, our church family can pray with you.",
    share: "Share a prayer request",
    failed: "That didn't work. Please try again.",
  },
  de: {
    all: "Alle Anliegen",
    answered: "Erhört",
    anonymous: "Anonym",
    pray: "Ich habe gebetet",
    prayed: "Du hast gebetet",
    count: (n: number) => (n === 1 ? "1 Person hat gebetet" : `${n} Personen haben gebetet`),
    none: "Sei die erste Person, die betet",
    answeredBadge: "Gebet erhört",
    emptyTitle: "Die Gebetswand ist gerade leer",
    emptyText: "Teile ein Anliegen – sobald wir es gelesen haben, kann unsere Gemeindefamilie mit dir beten.",
    share: "Gebetsanliegen teilen",
    failed: "Das hat nicht geklappt. Bitte versuch es noch einmal.",
  },
};

const prayedKey = (id: string) => `prayed:${id}`;

export default function PrayerWall({ posts }: { posts: PrayerWallPost[] }) {
  const lang = useLang();
  const t = text[lang];
  const supabase = useMemo(() => createClient(), []);
  const [counts, setCounts] = useState<Record<string, number>>(() => Object.fromEntries(posts.map((p) => [p.id, p.prayed_count])));
  const [prayed, setPrayed] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "answered">("all");

  // The page is cached, so fetch the current counts once it has loaded.
  useEffect(() => {
    if (posts.length === 0) return;
    supabase
      .from("prayer_wall")
      .select("id, prayed_count")
      .in("id", posts.map((p) => p.id))
      .then(({ data }) => {
        if (data) setCounts((c) => ({ ...c, ...Object.fromEntries(data.map((r) => [r.id, r.prayed_count as number])) }));
      });
  }, [posts, supabase]);

  // Remember on this device which requests the visitor already prayed for.
  useEffect(() => {
    try {
      setPrayed(new Set(posts.filter((p) => localStorage.getItem(prayedKey(p.id))).map((p) => p.id)));
    } catch {
      // Storage blocked: the button just won't remember.
    }
  }, [posts]);

  const pray = async (id: string) => {
    if (prayed.has(id) || busy) return;
    setBusy(id);
    setFailed(null);
    const { data, error } = await supabase.rpc("pray_for", { post_id: id });
    setBusy(null);
    if (error) {
      setFailed(id);
      return;
    }
    setCounts((c) => ({ ...c, [id]: typeof data === "number" ? data : (c[id] ?? 0) + 1 }));
    setPrayed((s) => new Set(s).add(id));
    try {
      localStorage.setItem(prayedKey(id), "1");
    } catch {
      // Storage blocked.
    }
  };

  const hasAnswered = posts.some((p) => p.is_answered);
  const visible = filter === "answered" ? posts.filter((p) => p.is_answered) : posts;

  if (posts.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center rounded-4xl border border-dashed border-navy-200 p-12 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-50 text-navy-700">
          <HandHeart className="h-7 w-7" />
        </span>
        <h2 className="mt-6 font-display text-2xl font-semibold text-navy-900">{t.emptyTitle}</h2>
        <p className="mt-2 text-navy-500">{t.emptyText}</p>
        <Button href="/prayer" variant="secondary" className="mt-8">
          <PenLine className="h-4 w-4" /> {t.share}
        </Button>
      </div>
    );
  }

  return (
    <div>
      {hasAnswered && (
        <div className="mb-10 flex justify-center gap-2">
          {(["all", "answered"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              className={cn(
                "rounded-full px-5 py-2.5 text-sm font-semibold transition-all",
                filter === f ? "bg-navy-900 text-white shadow-soft" : "bg-navy-50 text-navy-600 hover:bg-navy-100"
              )}
            >
              {f === "all" ? t.all : t.answered}
            </button>
          ))}
        </div>
      )}

      <ul className="columns-1 gap-6 sm:columns-2 lg:columns-3">
        {visible.map((p) => {
          // Never show "be the first" next to "You prayed".
          const count = Math.max(counts[p.id] ?? p.prayed_count, prayed.has(p.id) ? 1 : 0);
          const done = prayed.has(p.id);
          return (
            <li key={p.id} className="mb-6 break-inside-avoid">
              <article className={cn("rounded-4xl border bg-white p-7 shadow-card", p.is_answered ? "border-gold-200" : "border-navy-100/70")}>
                <header className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy-50 font-semibold text-navy-700" aria-hidden>
                    {(p.display_name || "?").charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-navy-900">{p.display_name || t.anonymous}</p>
                    <p className="text-xs text-navy-400" suppressHydrationWarning>
                      {formatDistanceToNow(new Date(p.created_at), { addSuffix: true, locale: dateLocale(lang) })}
                    </p>
                  </div>
                  {p.is_answered && (
                    <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-gold-50 px-2.5 py-1 text-xs font-semibold text-gold-700 ring-1 ring-gold-200">
                      <Sparkles className="h-3 w-3" /> {t.answeredBadge}
                    </span>
                  )}
                </header>
                <p className="mt-5 whitespace-pre-line leading-relaxed text-navy-700">{p.body}</p>
                <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-navy-50 pt-4">
                  <span className="text-xs text-navy-400" aria-live="polite">
                    {count > 0 ? t.count(count) : t.none}
                  </span>
                  <button
                    type="button"
                    onClick={() => pray(p.id)}
                    disabled={done || busy === p.id}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all",
                      done ? "bg-emerald-50 text-emerald-700" : "bg-gold-gradient text-navy-950 shadow-glow hover:-translate-y-0.5 disabled:opacity-60"
                    )}
                  >
                    {done ? <Check className="h-4 w-4" /> : <HandHeart className="h-4 w-4" />}
                    {done ? t.prayed : t.pray}
                  </button>
                  {failed === p.id && <p className="w-full text-xs font-medium text-red-600">{t.failed}</p>}
                </footer>
              </article>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
