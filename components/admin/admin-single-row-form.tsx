"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { CheckCircle2, ExternalLink, Loader2, RotateCcw, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { revalidateSite } from "@/app/admin/revalidate-action";
import { FieldRow, FormDirtyContext, PageHeader, useAdmin, type FieldConfig } from "@/components/admin/admin-ui";
import { buildPayload } from "@/components/admin/form-utils";
import { cn } from "@/lib/utils";

type Row = Record<string, unknown>;

/**
 * For tables that only ever hold a single row (homepage_content,
 * about_content, new_here_content, site_settings, watch_online_settings):
 * loads that row (creating a default one if none exists yet) and renders it
 * as a sectioned form with a sticky save bar.
 */
export default function AdminSingleRowForm({
  table,
  title,
  description,
  fields,
  defaults,
  previewHref,
}: {
  table: string;
  title: string;
  description?: string;
  fields: FieldConfig[];
  defaults: Row;
  /** Public page this content appears on, for a "View page" link. */
  previewHref?: string;
}) {
  const supabase = useMemo(() => createClient(), []);
  const { toast } = useAdmin();
  const [row, setRow] = useState<Row | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  // Bumping this remounts the form so it shows freshly saved / reset values.
  const [formKey, setFormKey] = useState(0);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from(table).select("*").limit(1).maybeSingle();
    if (error) return setLoadError(error.message);
    if (data) return setRow(data);
    const { data: created, error: insertError } = await supabase.from(table).insert(defaults).select().single();
    if (insertError) setLoadError(insertError.message);
    else setRow(created);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase, table]);

  useEffect(() => {
    load();
  }, [load]);

  // Warn before leaving the page with unsaved edits.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const markDirty = useCallback(() => setDirty(true), []);

  const sections = useMemo(() => {
    const map = new Map<string, FieldConfig[]>();
    for (const f of fields) {
      const name = f.section ?? "";
      map.set(name, [...(map.get(name) ?? []), f]);
    }
    return [...map.entries()];
  }, [fields]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!row) return;
    setSaving(true);
    try {
      const payload = await buildPayload({ form: e.currentTarget, fields, supabase, table });
      const { data, error } = await supabase.from(table).update(payload).eq("id", row.id as string).select().single();
      if (error) throw new Error(error.message);
      setRow(data);
      setDirty(false);
      setSavedAt(new Date());
      setFormKey((k) => k + 1);
      toast("Saved — the website is updated.");
      await revalidateSite();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Couldn't save.", "error");
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setDirty(false);
    setFormKey((k) => k + 1);
  };

  const viewLink = previewHref && (
    <a href={previewHref} target="_blank" rel="noreferrer" className="btn-admin-secondary">
      <ExternalLink className="h-4 w-4" /> View page
    </a>
  );

  if (loadError) {
    return (
      <div>
        <PageHeader title={title} description={description} />
        <div className="admin-card px-6 py-5 text-sm text-red-700">Couldn&apos;t load this page&apos;s content: {loadError}</div>
      </div>
    );
  }

  if (!row) {
    return (
      <div>
        <PageHeader title={title} description={description} actions={viewLink} />
        <div className="max-w-3xl space-y-6">
          {[0, 1].map((i) => (
            <div key={i} className="admin-card space-y-4 p-6">
              <div className="h-4 w-40 animate-pulse rounded bg-navy-50" />
              <div className="h-10 animate-pulse rounded-xl bg-navy-50/70" />
              <div className="h-24 animate-pulse rounded-xl bg-navy-50/70" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title={title} description={description} actions={viewLink} />

      <FormDirtyContext.Provider value={markDirty}>
      <form key={formKey} onSubmit={handleSubmit} onChange={() => setDirty(true)} className="max-w-3xl space-y-6 pb-24">
        {sections.map(([name, sectionFields]) => (
          <fieldset key={name || "main"} className="admin-card p-5 sm:p-6">
            {name && <legend className="sr-only">{name}</legend>}
            {name && <h2 className="mb-5 border-b border-navy-50 pb-3 font-display text-base font-semibold text-navy-900">{name}</h2>}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {sectionFields.map((field) => (
                <FieldRow key={field.key} field={field} value={row[field.key]} />
              ))}
            </div>
          </fieldset>
        ))}

        {/* Sticky save bar */}
        <div className="sticky bottom-4 z-20">
          <div
            className={cn(
              "flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 shadow-soft backdrop-blur transition-colors sm:px-5",
              dirty ? "border-gold-200 bg-white/95" : "border-navy-100 bg-white/90"
            )}
          >
            <p className="flex items-center gap-2 text-sm text-navy-500">
              {dirty ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-gold-500" /> Unsaved changes
                </>
              ) : savedAt ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Saved {formatDistanceToNow(savedAt, { addSuffix: true })}
                </>
              ) : (
                "All changes saved"
              )}
            </p>
            <div className="flex gap-2">
              {dirty && (
                <button type="button" onClick={reset} className="btn-admin-secondary">
                  <RotateCcw className="h-4 w-4" /> <span className="hidden sm:inline">Discard</span>
                </button>
              )}
              <button type="submit" disabled={saving || !dirty} className="btn-admin-primary">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </div>
        </div>
      </form>
      </FormDirtyContext.Provider>
    </div>
  );
}
