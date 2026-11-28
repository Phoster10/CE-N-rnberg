"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { format, formatDistanceToNow } from "date-fns";
import { ChevronDown, Copy, Globe2, Inbox, Lock, Mail, Search, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { EmptyState, Pill, useAdmin } from "@/components/admin/admin-ui";
import { cn } from "@/lib/utils";

export type InboxItem = {
  id: string;
  created_at: string;
  status: string;
  name: string | null;
  email: string | null;
  body: string;
  visibility?: "public" | "private";
};

export type InboxStatus = { value: string; label: string; tone: "warning" | "info" | "success" | "neutral" };

export default function InboxList({
  table,
  items: initialItems,
  statuses,
  itemLabel,
  replySubject,
}: {
  table: string;
  items: InboxItem[];
  statuses: InboxStatus[];
  itemLabel: string;
  replySubject: string;
}) {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const { toast, confirm } = useAdmin();
  const [items, setItems] = useState(initialItems);
  const [filter, setFilter] = useState<string>(statuses[0].value);
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: items.length };
    for (const s of statuses) c[s.value] = items.filter((i) => i.status === s.value).length;
    return c;
  }, [items, statuses]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (i) =>
        (filter === "all" || i.status === filter) &&
        (!q || [i.name, i.email, i.body].some((v) => v?.toLowerCase().includes(q)))
    );
  }, [items, filter, query]);

  const statusOf = (value: string) => statuses.find((s) => s.value === value) ?? statuses[0];

  const setStatus = async (item: InboxItem, status: string) => {
    setBusyId(item.id);
    const { error } = await supabase.from(table).update({ status }).eq("id", item.id);
    setBusyId(null);
    if (error) return toast(`Couldn't update: ${error.message}`, "error");
    setItems((all) => all.map((i) => (i.id === item.id ? { ...i, status } : i)));
    toast(`Marked as “${statusOf(status).label.toLowerCase()}”.`);
    router.refresh(); // updates the sidebar badges
  };

  const open = (item: InboxItem) => {
    const next = openId === item.id ? null : item.id;
    setOpenId(next);
    // Opening a brand-new contact message counts as reading it.
    if (next && table === "contact_messages" && item.status === "new") setStatus(item, "read");
  };

  const remove = async (item: InboxItem) => {
    const ok = await confirm({
      title: `Delete this ${itemLabel}?`,
      message: `From ${item.name || "Anonymous"}. This can't be undone.`,
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    const { error } = await supabase.from(table).delete().eq("id", item.id);
    if (error) return toast(`Couldn't delete: ${error.message}`, "error");
    setItems((all) => all.filter((i) => i.id !== item.id));
    toast(`${itemLabel.charAt(0).toUpperCase() + itemLabel.slice(1)} deleted.`);
    router.refresh();
  };

  const tabs = [...statuses.map((s) => ({ value: s.value, label: s.label })), { value: "all", label: "All" }];

  return (
    <div className="admin-card overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-navy-100/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div role="tablist" className="-mx-1 flex gap-1 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.value}
              role="tab"
              aria-selected={filter === t.value}
              onClick={() => setFilter(t.value)}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                filter === t.value ? "bg-navy-900 text-white" : "text-navy-500 hover:bg-navy-50 hover:text-navy-800"
              )}
            >
              {t.label}
              <span className={cn("rounded-full px-1.5 text-xs tabular-nums", filter === t.value ? "bg-white/15" : "bg-navy-50")}>
                {counts[t.value] ?? 0}
              </span>
            </button>
          ))}
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-300" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email or text…"
            aria-label="Search"
            className="w-full rounded-lg border border-navy-100 bg-navy-50/40 py-2 pl-9 pr-3 text-sm placeholder:text-navy-300 focus:border-gold-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={query ? "No matches" : filter === statuses[0].value ? "You're all caught up" : "Nothing here"}
          message={query ? `Nothing matches "${query}".` : filter === statuses[0].value ? `No new ${itemLabel}s right now.` : undefined}
        />
      ) : (
        <ul className="divide-y divide-navy-50">
          {visible.map((item) => {
            const isOpen = openId === item.id;
            const s = statusOf(item.status);
            const isNew = item.status === statuses[0].value;
            return (
              <li key={item.id} className={cn("transition-colors", isOpen ? "bg-navy-50/40" : "hover:bg-navy-50/30")}>
                <button onClick={() => open(item)} aria-expanded={isOpen} className="flex w-full items-start gap-3 px-4 py-4 text-left sm:px-5">
                  <span
                    className={cn(
                      "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                      isNew ? "bg-gold-gradient text-navy-950" : "bg-navy-50 text-navy-500"
                    )}
                    aria-hidden
                  >
                    {(item.name || "?").trim().charAt(0).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className={cn("text-sm", isNew ? "font-semibold text-navy-900" : "font-medium text-navy-700")}>
                        {item.name || "Anonymous"}
                      </span>
                      {item.visibility && (
                        <span className="inline-flex items-center gap-1 text-xs text-navy-400">
                          {item.visibility === "public" ? <Globe2 className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                          {item.visibility === "public" ? "Public" : "Private"}
                        </span>
                      )}
                    </span>
                    <span className={cn("mt-1 block text-sm text-navy-500", !isOpen && "line-clamp-2")}>{item.body}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className="text-xs text-navy-400" title={format(new Date(item.created_at), "d MMM yyyy, HH:mm")}>
                      {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Pill tone={s.tone}>{s.label}</Pill>
                      <ChevronDown className={cn("h-4 w-4 text-navy-300 transition-transform", isOpen && "rotate-180")} />
                    </span>
                  </span>
                </button>

                {isOpen && (
                  <div className="flex flex-wrap items-center gap-2 px-4 pb-4 pl-16 sm:px-5 sm:pl-[4.25rem]">
                    <p className="w-full text-xs text-navy-400">
                      Received {format(new Date(item.created_at), "EEEE d MMMM yyyy 'at' HH:mm")}
                      {item.email && <> · {item.email}</>}
                    </p>
                    <div className="flex rounded-lg border border-navy-100 bg-white p-0.5">
                      {statuses.map((opt) => (
                        <button
                          key={opt.value}
                          disabled={busyId === item.id}
                          onClick={() => item.status !== opt.value && setStatus(item, opt.value)}
                          className={cn(
                            "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                            item.status === opt.value ? "bg-navy-900 text-white" : "text-navy-500 hover:bg-navy-50"
                          )}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                    {item.email && (
                      <a href={`mailto:${item.email}?subject=${encodeURIComponent(replySubject)}`} className="btn-admin-ghost border border-navy-100 bg-white">
                        <Mail className="h-3.5 w-3.5" /> Reply by email
                      </a>
                    )}
                    <button
                      onClick={() => navigator.clipboard.writeText(item.body).then(() => toast("Copied to clipboard."))}
                      className="btn-admin-ghost border border-navy-100 bg-white"
                    >
                      <Copy className="h-3.5 w-3.5" /> Copy text
                    </button>
                    <button onClick={() => remove(item)} className="btn-admin-ghost ml-auto text-red-600 hover:bg-red-50 hover:text-red-700">
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
