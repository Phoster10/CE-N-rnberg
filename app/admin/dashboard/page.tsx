import Link from "next/link";
import { format, formatDistanceToNow } from "date-fns";
import {
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  HandHeart,
  Home,
  ImagePlus,
  Megaphone,
  MessageSquare,
  Quote,
  Radio,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

async function getOverview() {
  const supabase = await createClient();
  const now = new Date().toISOString();
  const [prayers, messages, testimonies, upcoming, recentPrayers, recentMessages, live, announcements] = await Promise.all([
    supabase.from("prayer_requests").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("testimonies").select("id", { count: "exact", head: true }).eq("is_published", false),
    supabase.from("events").select("id, title, start_at, location, is_published").gte("start_at", now).order("start_at").limit(4),
    supabase.from("prayer_requests").select("id, name, request, created_at, status").order("created_at", { ascending: false }).limit(4),
    supabase.from("contact_messages").select("id, name, message, created_at, status").order("created_at", { ascending: false }).limit(4),
    supabase.from("watch_online_settings").select("is_live").limit(1).maybeSingle(),
    supabase.from("announcements").select("id", { count: "exact", head: true }).eq("is_active", true),
  ]);

  return {
    newPrayers: prayers.count ?? 0,
    newMessages: messages.count ?? 0,
    pendingTestimonies: testimonies.count ?? 0,
    activeAnnouncements: announcements.count ?? 0,
    upcoming: upcoming.data ?? [],
    isLive: Boolean(live.data?.is_live),
    recent: [
      ...(recentPrayers.data ?? []).map((p) => ({
        id: p.id as string,
        kind: "prayer" as const,
        name: (p.name as string) || "Anonymous",
        text: p.request as string,
        created_at: p.created_at as string,
        isNew: p.status === "new",
      })),
      ...(recentMessages.data ?? []).map((m) => ({
        id: m.id as string,
        kind: "message" as const,
        name: m.name as string,
        text: m.message as string,
        created_at: m.created_at as string,
        isNew: m.status === "new",
      })),
    ]
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 6),
  };
}

function greeting() {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", timeZone: "Europe/Berlin" }).format(new Date()));
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default async function DashboardOverviewPage() {
  const o = await getOverview();
  const needsAttention = o.newPrayers + o.newMessages + o.pendingTestimonies;

  const stats = [
    { label: "New prayer requests", value: o.newPrayers, icon: HandHeart, href: "/admin/dashboard/prayer-requests" },
    { label: "Unread messages", value: o.newMessages, icon: MessageSquare, href: "/admin/dashboard/contact-messages" },
    { label: "Testimonies to review", value: o.pendingTestimonies, icon: Quote, href: "/admin/dashboard/testimonies" },
    { label: "Active announcements", value: o.activeAnnouncements, icon: Megaphone, href: "/admin/dashboard/announcements", neutral: true },
  ];

  const quickActions = [
    { label: "Add an event", icon: CalendarPlus, href: "/admin/dashboard/events" },
    { label: "Upload photos", icon: ImagePlus, href: "/admin/dashboard/gallery" },
    { label: "Post announcement", icon: Megaphone, href: "/admin/dashboard/announcements" },
    { label: "Edit homepage", icon: Home, href: "/admin/dashboard/homepage" },
  ];

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-navy-gradient px-6 py-8 text-white shadow-soft sm:px-8 sm:py-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gold-400/20 blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-gold-300">{format(new Date(), "EEEE, d MMMM")}</p>
            <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{greeting()}</h1>
            <p className="mt-2 max-w-md text-sm text-white/65">
              {needsAttention > 0
                ? `${needsAttention} ${needsAttention === 1 ? "item needs" : "items need"} your attention today.`
                : "You're all caught up. Everything on the website is in order."}
            </p>
          </div>
          <Link
            href="/admin/dashboard/watch-online"
            className={cn(
              "inline-flex items-center gap-2 self-start rounded-full px-4 py-2 text-sm font-medium ring-1 transition-colors sm:self-auto",
              o.isLive ? "bg-red-500/15 text-red-200 ring-red-400/40 hover:bg-red-500/25" : "bg-white/5 text-white/70 ring-white/15 hover:bg-white/10"
            )}
          >
            <span className="relative flex h-2.5 w-2.5">
              {o.isLive && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />}
              <span className={cn("relative inline-flex h-2.5 w-2.5 rounded-full", o.isLive ? "bg-red-500" : "bg-white/30")} />
            </span>
            {o.isLive ? "Live stream is ON" : "Not live"}
            <Radio className="h-4 w-4 opacity-60" />
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => {
          const highlight = !s.neutral && s.value > 0;
          return (
            <Link key={s.label} href={s.href} className="admin-card group p-5 transition-shadow hover:shadow-soft">
              <div className="flex items-center justify-between">
                <span className={cn("flex h-10 w-10 items-center justify-center rounded-xl", highlight ? "bg-gold-50 text-gold-600" : "bg-navy-50 text-navy-500")}>
                  <s.icon className="h-5 w-5" />
                </span>
                <ArrowRight className="h-4 w-4 text-navy-200 transition-transform group-hover:translate-x-0.5 group-hover:text-navy-400" />
              </div>
              <p className="mt-4 font-display text-3xl font-semibold tabular-nums text-navy-900">{s.value}</p>
              <p className="mt-0.5 text-sm text-navy-500">{s.label}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Recent activity */}
        <section className="admin-card lg:col-span-3">
          <header className="flex items-center justify-between border-b border-navy-50 px-5 py-4">
            <h2 className="font-display text-base font-semibold text-navy-900">Recent submissions</h2>
            <Link href="/admin/dashboard/prayer-requests" className="text-xs font-medium text-gold-600 hover:underline">
              Open inbox
            </Link>
          </header>
          {o.recent.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-navy-400">No prayer requests or messages yet.</p>
          ) : (
            <ul className="divide-y divide-navy-50">
              {o.recent.map((r) => (
                <li key={`${r.kind}-${r.id}`}>
                  <Link
                    href={r.kind === "prayer" ? "/admin/dashboard/prayer-requests" : "/admin/dashboard/contact-messages"}
                    className="flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-navy-50/40"
                  >
                    <span className={cn("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full", r.kind === "prayer" ? "bg-gold-50 text-gold-600" : "bg-sky-50 text-sky-600")}>
                      {r.kind === "prayer" ? <HandHeart className="h-4 w-4" /> : <MessageSquare className="h-4 w-4" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className={cn("truncate text-sm", r.isNew ? "font-semibold text-navy-900" : "font-medium text-navy-700")}>{r.name}</span>
                        {r.isNew && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" aria-label="New" />}
                      </span>
                      <span className="mt-0.5 block truncate text-sm text-navy-500">{r.text}</span>
                    </span>
                    <span className="shrink-0 text-xs text-navy-400">{formatDistanceToNow(new Date(r.created_at), { addSuffix: true })}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-6 lg:col-span-2">
          {/* Upcoming events */}
          <section className="admin-card">
            <header className="flex items-center justify-between border-b border-navy-50 px-5 py-4">
              <h2 className="font-display text-base font-semibold text-navy-900">Upcoming events</h2>
              <Link href="/admin/dashboard/events" className="text-xs font-medium text-gold-600 hover:underline">
                Manage
              </Link>
            </header>
            {o.upcoming.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <CalendarDays className="mx-auto h-6 w-6 text-navy-200" />
                <p className="mt-2 text-sm text-navy-400">No upcoming events scheduled.</p>
              </div>
            ) : (
              <ul className="divide-y divide-navy-50">
                {o.upcoming.map((e) => {
                  const d = new Date(e.start_at as string);
                  return (
                    <li key={e.id as string} className="flex items-center gap-3 px-5 py-3">
                      <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-navy-900 text-white">
                        <span className="text-[10px] font-semibold uppercase leading-none text-gold-300">{format(d, "MMM")}</span>
                        <span className="font-display text-base font-semibold leading-tight">{format(d, "d")}</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-navy-800">{e.title as string}</span>
                        <span className="block truncate text-xs text-navy-400">
                          {format(d, "EEE · HH:mm")}
                          {e.location ? ` · ${e.location}` : ""}
                          {!e.is_published && " · Hidden"}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Quick actions */}
          <section className="admin-card p-5">
            <h2 className="font-display text-base font-semibold text-navy-900">Quick actions</h2>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {quickActions.map((a) => (
                <Link
                  key={a.label}
                  href={a.href}
                  className="flex items-center gap-2.5 rounded-xl border border-navy-100 px-3 py-2.5 text-sm font-medium text-navy-700 transition-colors hover:border-gold-300 hover:bg-gold-50/50"
                >
                  <a.icon className="h-4 w-4 shrink-0 text-gold-600" />
                  <span className="truncate">{a.label}</span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
