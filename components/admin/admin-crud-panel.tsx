"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { format } from "date-fns";
import { ImageIcon, Inbox, Loader2, Pencil, Plus, Search, Trash2, Video, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { revalidateSite } from "@/app/admin/revalidate-action";
import {
  EmptyState,
  FieldRow,
  FormDirtyContext,
  MultiImageField,
  PageHeader,
  Pill,
  SkeletonRows,
  Switch,
  useAdmin,
  type FieldConfig,
  type Option,
} from "@/components/admin/admin-ui";
import { buildPayload, loadRelationOptions, uploadFile } from "@/components/admin/form-utils";
import { cn } from "@/lib/utils";

export type { FieldConfig, FieldType } from "@/components/admin/admin-ui";

type Row = Record<string, unknown>;

export default function AdminCrudPanel({
  table,
  title,
  description,
  fields,
  orderBy = "created_at",
  orderAscending = false,
  titleKey,
  subtitleKeys = [],
  imageKey,
  toggleKey,
  toggleLabel = "Published",
  mediaTypeKey,
  itemLabel = "item",
  layout = "list",
  embedded = false,
}: {
  table: string;
  title: string;
  description?: string;
  fields: FieldConfig[];
  orderBy?: string;
  orderAscending?: boolean;
  /** Column shown as each row's headline (defaults to the first field). */
  titleKey?: string;
  /** Columns shown as small metadata under the headline. */
  subtitleKeys?: string[];
  /** Image column used as a thumbnail. */
  imageKey?: string;
  /** Boolean column that gets an inline on/off switch on each row. */
  toggleKey?: string;
  toggleLabel?: string;
  /** Column that's set to "image"/"video" automatically from the uploaded file. */
  mediaTypeKey?: string;
  /** Singular noun for buttons and messages, e.g. "event". */
  itemLabel?: string;
  layout?: "list" | "grid";
  /** Renders a smaller heading when several panels share a page. */
  embedded?: boolean;
}) {
  const supabase = useMemo(() => createClient(), []);
  const { toast, confirm } = useAdmin();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Row | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [relationOptions, setRelationOptions] = useState<Record<string, Option[]>>({});

  const markDirty = useCallback(() => setDirty(true), []);

  const [fileCount, setFileCount] = useState(0);
  const [progress, setProgress] = useState<string | null>(null);
  // Only new entries can take several files; editing changes a single row.
  const multiField = editing ? undefined : fields.find((f) => f.type === "image" && f.multiple);

  const headKey = titleKey ?? fields[0].key;
  const fieldByKey = useMemo(() => Object.fromEntries(fields.map((f) => [f.key, f])), [fields]);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from(table).select("*").order(orderBy, { ascending: orderAscending });
    if (error) toast(`Couldn't load ${title.toLowerCase()}: ${error.message}`, "error");
    else setRows(data ?? []);
    setLoading(false);
  }, [supabase, table, orderBy, orderAscending, title, toast]);

  useEffect(() => {
    load();
    loadRelationOptions(supabase, fields).then(setRelationOptions);
  }, [load, supabase, fields]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      fields.some((f) => f.type !== "image" && String(r[f.key] ?? "").toLowerCase().includes(q))
    );
  }, [rows, query, fields]);

  const openDrawer = (row: Row | null) => {
    setEditing(row);
    setFormError(null);
    setDirty(false);
    setFileCount(0);
    setDrawerOpen(true);
    // Album lists etc. may have changed in another panel on the same page.
    loadRelationOptions(supabase, fields).then(setRelationOptions);
  };

  const closeDrawer = useCallback(async () => {
    if (dirty && !(await confirm({ title: "Discard changes?", message: "You have unsaved changes in this form.", confirmLabel: "Discard", danger: true }))) return;
    setDrawerOpen(false);
    setEditing(null);
  }, [dirty, confirm]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("[role=alertdialog]")) closeDrawer();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen, closeDrawer]);

  const handleDelete = async (row: Row) => {
    const name = String(row[headKey] ?? `this ${itemLabel}`);
    const ok = await confirm({
      title: `Delete ${itemLabel}?`,
      message: `"${truncate(name, 60)}" will be permanently removed from the website.`,
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    const { error } = await supabase.from(table).delete().eq("id", row.id as string);
    if (error) return toast(`Couldn't delete: ${error.message}`, "error");
    setRows((all) => all.filter((r) => r.id !== row.id));
    if (drawerOpen) {
      setDrawerOpen(false);
      setEditing(null);
    }
    toast(`${capitalize(itemLabel)} deleted.`);
    await revalidateSite();
  };

  const handleToggle = async (row: Row, value: boolean) => {
    if (!toggleKey) return;
    setTogglingId(row.id as string);
    const { error } = await supabase.from(table).update({ [toggleKey]: value }).eq("id", row.id as string);
    setTogglingId(null);
    if (error) return toast(`Couldn't update: ${error.message}`, "error");
    setRows((all) => all.map((r) => (r.id === row.id ? { ...r, [toggleKey]: value } : r)));
    toast(value ? `${capitalize(itemLabel)} is now live on the site.` : `${capitalize(itemLabel)} hidden from the site.`);
    await revalidateSite();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const form = e.currentTarget;
      if (multiField) {
        const count = await createMany(form, multiField);
        await finishSave(count === 1 ? `${capitalize(itemLabel)} added.` : `${count} ${itemLabel}s added.`);
        return;
      }
      const payload = await buildPayload({ form, fields, supabase, table });

      for (const f of fields.filter((f) => f.type === "image" && f.required)) {
        if (!(payload[f.key] ?? editing?.[f.key])) throw new Error(`Please add a file for "${f.label}".`);
      }
      if (mediaTypeKey) {
        const mediaField = fields.find((f) => f.type === "image" && f.allowVideo);
        const file = mediaField && (form.elements.namedItem(mediaField.key) as HTMLInputElement | null)?.files?.[0];
        if (file) payload[mediaTypeKey] = file.type.startsWith("video/") ? "video" : "image";
      }

      const result = editing
        ? await supabase.from(table).update(payload).eq("id", editing.id as string)
        : await supabase.from(table).insert(payload);
      if (result.error) throw new Error(result.error.message);

      await finishSave(editing ? "Changes saved." : `${capitalize(itemLabel)} created.`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
      setProgress(null);
    }
  };

  /**
   * One row per chosen file, sharing the other form values. All or nothing: if any
   * step fails, files already uploaded are removed so retrying cannot duplicate them.
   */
  const createMany = async (form: HTMLFormElement, field: FieldConfig) => {
    const files = Array.from((form.elements.namedItem(field.key) as HTMLInputElement).files ?? []);
    if (field.required && files.length === 0) throw new Error(`Please add a file for "${field.label}".`);
    const shared = await buildPayload({ form, fields: fields.filter((f) => f.key !== field.key), supabase, table });

    const uploaded: { bucket: string; path: string }[] = [];
    try {
      const newRows: Row[] = [];
      for (const [i, file] of files.entries()) {
        setProgress(`Uploading ${i + 1} of ${files.length}…`);
        const result = await uploadFile({ file, field, supabase, table });
        uploaded.push(result);
        newRows.push({
          ...shared,
          [field.key]: result.url,
          ...(mediaTypeKey ? { [mediaTypeKey]: file.type.startsWith("video/") ? "video" : "image" } : {}),
        });
      }
      setProgress("Saving…");
      const { error } = await supabase.from(table).insert(newRows);
      if (error) throw new Error(error.message);
    } catch (err) {
      await Promise.all(uploaded.map((u) => supabase.storage.from(u.bucket).remove([u.path])));
      throw err;
    }
    return files.length;
  };

  const finishSave = async (message: string) => {
    setDrawerOpen(false);
    setEditing(null);
    toast(message);
    await load();
    await revalidateSite();
  };

  /* ---------------- rendering helpers ---------------- */

  const displayValue = (key: string, value: unknown): string => {
    const field = fieldByKey[key];
    if (value === null || value === undefined || value === "") return "";
    if (field?.type === "select") return field.options?.find((o) => o.value === String(value))?.label ?? String(value);
    if (field?.type === "relation") return relationOptions[key]?.find((o) => o.value === value)?.label ?? "";
    if (field?.type === "datetime") return safeFormat(value as string, "EEE d MMM yyyy · HH:mm");
    if (field?.type === "date") return safeFormat(value as string, "EEE d MMM yyyy");
    if (field?.type === "time") return String(value).slice(0, 5);
    if (field?.type === "boolean") return value ? field.label : "";
    return String(value);
  };

  const Thumb = ({ row, className }: { row: Row; className?: string }) => {
    const url = imageKey ? (row[imageKey] as string | null) : null;
    const isVideo = (mediaTypeKey && row[mediaTypeKey] === "video") || (url && /\.(mp4|webm|mov)(\?|$)/i.test(url));
    if (!url)
      return (
        <span className={cn("flex items-center justify-center bg-navy-50 text-navy-300", className)}>
          <ImageIcon className="h-5 w-5" />
        </span>
      );
    if (isVideo)
      return (
        <span className={cn("relative block overflow-hidden bg-navy-900", className)}>
          <video src={url} className="h-full w-full object-cover opacity-80" muted preload="metadata" />
          <Video className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 text-white" />
        </span>
      );
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" loading="lazy" className={cn("object-cover", className)} />;
  };

  const meta = (row: Row) =>
    subtitleKeys
      .map((k) => displayValue(k, row[k]))
      .filter(Boolean)
      .join("  ·  ");

  /* ---------------- render ---------------- */

  const addButton = (
    <button onClick={() => openDrawer(null)} className="btn-admin-gold">
      <Plus className="h-4 w-4" /> New {itemLabel}
    </button>
  );

  return (
    <section>
      {embedded ? (
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-navy-900">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-navy-500">{description}</p>}
          </div>
          {addButton}
        </div>
      ) : (
        <PageHeader title={title} description={description} actions={addButton} />
      )}

      <div className="admin-card overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy-100/80 px-4 py-3 sm:px-5">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-300" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${title.toLowerCase()}…`}
              aria-label={`Search ${title}`}
              className="w-full rounded-lg border border-navy-100 bg-navy-50/40 py-2 pl-9 pr-3 text-sm placeholder:text-navy-300 focus:border-gold-500 focus:bg-white focus:outline-none"
            />
          </div>
          <p className="text-xs font-medium text-navy-400">
            {loading ? "Loading…" : query ? `${filtered.length} of ${rows.length}` : `${rows.length} total`}
          </p>
        </div>

        {loading ? (
          <SkeletonRows />
        ) : filtered.length === 0 ? (
          query ? (
            <EmptyState icon={Search} title="No matches" message={`Nothing matches "${query}".`} />
          ) : (
            <EmptyState
              icon={Inbox}
              title={`No ${title.toLowerCase()} yet`}
              message={`Create the first ${itemLabel} and it will appear on the website.`}
              action={addButton}
            />
          )
        ) : layout === "grid" ? (
          <div className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 sm:p-5 xl:grid-cols-4">
            {filtered.map((row) => (
              <div key={row.id as string} className="group overflow-hidden rounded-xl border border-navy-100 bg-white transition-shadow hover:shadow-card">
                <button onClick={() => openDrawer(row)} className="block w-full text-left" aria-label={`Edit ${String(row[headKey] ?? itemLabel)}`}>
                  <Thumb row={row} className="aspect-[4/3] w-full" />
                </button>
                <div className="flex items-start justify-between gap-2 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-navy-800">{displayValue(headKey, row[headKey]) || <span className="text-navy-300">No caption</span>}</p>
                    {meta(row) && <p className="mt-0.5 truncate text-xs text-navy-400">{meta(row)}</p>}
                  </div>
                  <RowActions onEdit={() => openDrawer(row)} onDelete={() => handleDelete(row)} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <ul className="divide-y divide-navy-50">
            {filtered.map((row) => (
              <li key={row.id as string} className="group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-navy-50/40 sm:px-5">
                {imageKey && <Thumb row={row} className="h-12 w-12 shrink-0 rounded-lg" />}
                <button onClick={() => openDrawer(row)} className="min-w-0 flex-1 text-left">
                  <p className="truncate font-medium text-navy-900">{displayValue(headKey, row[headKey]) || "Untitled"}</p>
                  {meta(row) && <p className="mt-0.5 truncate text-xs text-navy-400">{meta(row)}</p>}
                </button>
                {toggleKey && (
                  <div className="hidden items-center gap-2 sm:flex">
                    <Pill tone={row[toggleKey] ? "success" : "neutral"}>{row[toggleKey] ? toggleLabel : "Hidden"}</Pill>
                    <Switch
                      checked={Boolean(row[toggleKey])}
                      disabled={togglingId === row.id}
                      onChange={(v) => handleToggle(row, v)}
                    />
                  </div>
                )}
                <RowActions onEdit={() => openDrawer(row)} onDelete={() => handleDelete(row)} />
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Slide-over editor */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[150] flex justify-end">
          <div className="absolute inset-0 animate-[admin-fade_0.2s_ease-out] bg-navy-950/40 backdrop-blur-[2px]" onClick={closeDrawer} />
          <form
            onSubmit={handleSubmit}
            onChange={() => setDirty(true)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
            className="relative flex h-full w-full max-w-xl animate-[drawer-in_0.28s_cubic-bezier(0.22,1,0.36,1)] flex-col bg-white shadow-lift"
          >
            <header className="flex items-center justify-between border-b border-navy-100 px-6 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">{editing ? "Editing" : "New"}</p>
                <h2 id="drawer-title" className="mt-0.5 font-display text-lg font-semibold text-navy-900">
                  {editing ? truncate(String(editing[headKey] ?? capitalize(itemLabel)), 48) : `Add ${itemLabel}`}
                </h2>
              </div>
              <button type="button" onClick={closeDrawer} className="rounded-lg p-2 text-navy-400 hover:bg-navy-50 hover:text-navy-700" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </header>

            <FormDirtyContext.Provider value={markDirty}>
            <DrawerBody key={(editing?.id as string) ?? "new"}>
              {formError && <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700 sm:col-span-2">{formError}</div>}
              {fields.map((field, i) => (
                <Fragment key={field.key}>
                {field.section && field.section !== fields[i - 1]?.section && (
                  <h3 className="border-t border-navy-100 pt-5 text-sm font-semibold text-navy-900 sm:col-span-2">{field.section}</h3>
                )}
                {field.key === multiField?.key ? (
                  <div key={field.key} className="sm:col-span-2">
                    <p className="field-label">
                      {field.label}
                      {field.required && <span className="ml-0.5 text-red-500">*</span>}
                    </p>
                    <MultiImageField field={field} onCountChange={setFileCount} />
                    {fileCount > 1 && (
                      <p className="mt-1.5 text-xs text-navy-400">
                        The details below apply to all {fileCount} files. You can edit each one afterwards.
                      </p>
                    )}
                  </div>
                ) : (
                  <FieldRow field={field} value={editing?.[field.key]} relationOptions={relationOptions[field.key]} />
                )}
                </Fragment>
              ))}
            </DrawerBody>
            </FormDirtyContext.Provider>

            <footer className="flex items-center gap-2 border-t border-navy-100 bg-navy-50/40 px-6 py-4">
              {editing && (
                <button type="button" onClick={() => handleDelete(editing)} className="btn-admin-ghost mr-auto text-red-600 hover:bg-red-50 hover:text-red-700">
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              )}
              <div className="ml-auto flex gap-2">
                <button type="button" onClick={closeDrawer} className="btn-admin-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-admin-primary min-w-[8rem]">
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {saving ? progress ?? "Saving…" : editing ? "Save changes" : multiField && fileCount > 1 ? `Add ${fileCount} ${itemLabel}s` : `Create ${itemLabel}`}
                </button>
              </div>
            </footer>
          </form>
        </div>
      )}
    </section>
  );
}

function DrawerBody({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("input:not([type=hidden]):not(.sr-only), textarea, select")?.focus();
  }, []);
  return (
    <div ref={ref} className="grid flex-1 grid-cols-1 content-start gap-5 overflow-y-auto px-6 py-6 sm:grid-cols-2">
      {children}
    </div>
  );
}

function RowActions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex shrink-0 gap-0.5">
      <button onClick={onEdit} className="rounded-lg p-2 text-navy-400 transition-colors hover:bg-navy-50 hover:text-navy-800" aria-label="Edit">
        <Pencil className="h-4 w-4" />
      </button>
      <button onClick={onDelete} className="rounded-lg p-2 text-navy-400 transition-colors hover:bg-red-50 hover:text-red-600" aria-label="Delete">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

function safeFormat(value: string, pattern: string) {
  const d = new Date(value);
  return isNaN(d.getTime()) ? value : format(d, pattern);
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const truncate = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
