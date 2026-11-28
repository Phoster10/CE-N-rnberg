"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  Clock,
  DoorOpen,
  ExternalLink,
  HandHeart,
  Home,
  Images,
  Info,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Quote,
  Settings,
  Users2,
  Video,
  X,
  HeartHandshake,
} from "lucide-react";
import { logoutAction } from "@/app/admin/login/actions";
import { AdminProvider } from "@/components/admin/admin-ui";
import { cn } from "@/lib/utils";

type Badges = { prayers: number; messages: number; testimonies: number; wall: number };

const groups = [
  {
    label: null,
    items: [{ label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Inbox",
    items: [
      { label: "Prayer Requests", href: "/admin/dashboard/prayer-requests", icon: HandHeart, badge: "prayers" as const },
      { label: "Prayer Wall", href: "/admin/dashboard/prayer-wall", icon: HeartHandshake, badge: "wall" as const },
      { label: "Contact Messages", href: "/admin/dashboard/contact-messages", icon: MessageSquare, badge: "messages" as const },
      { label: "Testimonies", href: "/admin/dashboard/testimonies", icon: Quote, badge: "testimonies" as const },
    ],
  },
  {
    label: "Pages",
    items: [
      { label: "Homepage", href: "/admin/dashboard/homepage", icon: Home },
      { label: "About Us", href: "/admin/dashboard/about", icon: Info },
      { label: "New Here", href: "/admin/dashboard/new-here", icon: DoorOpen },
    ],
  },
  {
    label: "Church Life",
    items: [
      { label: "Service Times", href: "/admin/dashboard/service-times", icon: Clock },
      { label: "Events", href: "/admin/dashboard/events", icon: CalendarDays },
      { label: "Announcements", href: "/admin/dashboard/announcements", icon: Megaphone },
      { label: "Ministries", href: "/admin/dashboard/ministries", icon: Users2 },
      { label: "Rhapsody of Realities", href: "/admin/dashboard/rhapsody", icon: BookOpen },
    ],
  },
  {
    label: "Media",
    items: [
      { label: "Gallery", href: "/admin/dashboard/gallery", icon: Images },
      { label: "Watch Online", href: "/admin/dashboard/watch-online", icon: Video },
    ],
  },
  {
    label: "Settings",
    items: [{ label: "Site Settings", href: "/admin/dashboard/site-settings", icon: Settings }],
  },
];

export default function AdminShell({
  children,
  badges,
  userEmail,
  logo,
}: {
  children: React.ReactNode;
  badges: Badges;
  userEmail: string | null;
  logo: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => setMobileOpen(false), [pathname]);

  const isActive = (href: string) => (href === "/admin/dashboard" ? pathname === href : pathname.startsWith(href));
  const current = groups.flatMap((g) => g.items).find((i) => isActive(i.href));

  const sidebar = (
    <div className="flex h-full flex-col bg-navy-gradient text-white">
      <div className="flex items-center gap-3 px-5 py-5">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">{logo}</span>
        <div className="leading-tight">
          <p className="font-display text-[15px] font-semibold">Christ Embassy</p>
          <p className="text-xs text-gold-300/90">Nürnberg · Admin</p>
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-4 pt-2" aria-label="Admin">
        {groups.map((group, gi) => (
          <div key={gi}>
            {group.label && (
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/35">{group.label}</p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(item.href);
                const count = "badge" in item && item.badge ? badges[item.badge] : 0;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        active ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
                      )}
                    >
                      {active && <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-gold-400" />}
                      <item.icon className={cn("h-[18px] w-[18px] shrink-0", active ? "text-gold-300" : "text-white/45 group-hover:text-white/80")} />
                      <span className="flex-1 truncate">{item.label}</span>
                      {count > 0 && (
                        <span className="min-w-[1.25rem] rounded-full bg-gold-400 px-1.5 py-px text-center text-[11px] font-bold tabular-nums text-navy-950">
                          {count > 99 ? "99+" : count}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-white/60 transition-colors hover:bg-white/5 hover:text-white"
        >
          <ExternalLink className="h-[18px] w-[18px] text-white/45" /> View website
        </a>
        <div className="mt-2 flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-gradient text-xs font-bold text-navy-950" aria-hidden>
            {(userEmail ?? "A").charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-white/40">Signed in as</p>
            <p className="truncate text-xs font-medium text-white/85">{userEmail ?? "Admin"}</p>
          </div>
          <form action={logoutAction}>
            <button type="submit" className="rounded-lg p-1.5 text-white/50 transition-colors hover:bg-white/10 hover:text-white" aria-label="Sign out" title="Sign out">
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <AdminProvider>
      <div className="min-h-screen bg-[#f5f6fa]">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{sidebar}</aside>

        {/* Mobile top bar + drawer */}
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-navy-100 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
          <button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-navy-700 hover:bg-navy-50" aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <p className="truncate font-display text-base font-semibold text-navy-900">{current?.label ?? "Admin"}</p>
        </header>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
            <div className="relative h-full w-72 max-w-[85vw] animate-menu-in shadow-lift">
              {sidebar}
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-5 rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}

        <main className="lg:pl-64">
          <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</div>
        </main>
      </div>
    </AdminProvider>
  );
}
