"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, FolderOpen, ImagePlus, Trash2, Undo2, X, XCircle } from "lucide-react";
import { filesFromDrop, isJunkFile, isShrinkable, MAX_PHOTO_PICK_SIZE } from "@/components/admin/media-prep";
import { cn } from "@/lib/utils";
import { isoToBerlinInput } from "@/lib/schedule";

/* ------------------------------------------------------------------ */
/* Field configuration shared by the list editor and single-page forms */
/* ------------------------------------------------------------------ */

export type FieldType =
  | "text"
  | "textarea"
  | "datetime"
  | "date"
  | "time"
  | "boolean"
  | "number"
  | "select"
  | "image"
  | "url"
  | "email"
  | "relation";

export type FieldConfig = {
  key: string;
  label: string;
  type: FieldType;
  options?: { label: string; value: string }[];
  /** For "relation" fields: the table to pick a row from and which column to show. */
  relation?: { table: string; labelKey: string };
  required?: boolean;
  bucket?: string;
  helpText?: string;
  placeholder?: string;
  rows?: number;
  /** Groups fields under a heading on single-page forms. */
  section?: string;
  /** Fields marked "half" sit side-by-side on wider screens. */
  width?: "half" | "full";
  /** Lets several files be chosen when creating, one row per file (list editors only). */
  multiple?: boolean;
  /** Accepts video files as well as images (image fields only). */
  allowVideo?: boolean;
};

export type Option = { label: string; value: string };

/** Lets inputs that do not emit a native change event (e.g. "Remove photo") flag the form as edited. */
export const FormDirtyContext = createContext<() => void>(() => {});

/* ------------------------------------------------------------------ */
/* Toasts + confirm dialog                                             */
/* ------------------------------------------------------------------ */

type Toast = { id: number; kind: "success" | "error"; message: string };
type ConfirmOptions = { title: string; message?: string; confirmLabel?: string; danger?: boolean };

type AdminContextValue = {
  toast: (message: string, kind?: Toast["kind"]) => void;
  confirm: (opts: ConfirmOptions) => Promise<boolean>;
};

const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside <AdminProvider>");
  return ctx;
}

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [pending, setPending] = useState<(ConfirmOptions & { resolve: (v: boolean) => void }) | null>(null);
  const nextId = useRef(1);

  const toast = useCallback((message: string, kind: Toast["kind"] = "success") => {
    const id = nextId.current++;
    setToasts((t) => [...t, { id, kind, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === "error" ? 7000 : 3500);
  }, []);

  const confirm = useCallback(
    (opts: ConfirmOptions) => new Promise<boolean>((resolve) => setPending({ ...opts, resolve })),
    []
  );

  const settle = (value: boolean) => {
    pending?.resolve(value);
    setPending(null);
  };

  useEffect(() => {
    if (!pending) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") settle(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending]);

  return (
    <AdminContext.Provider value={{ toast, confirm }}>
      {children}

      {/* Toast stack */}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[200] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 sm:bottom-6 sm:right-6">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className="pointer-events-auto flex animate-menu-in items-start gap-3 rounded-xl border border-navy-100 bg-white px-4 py-3 text-sm shadow-soft"
          >
            {t.kind === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            )}
            <p className="flex-1 text-navy-800">{t.message}</p>
            <button
              onClick={() => setToasts((all) => all.filter((x) => x.id !== t.id))}
              className="text-navy-300 hover:text-navy-600"
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Confirm dialog */}
      {pending && (
        <div
          className="fixed inset-0 z-[190] flex items-center justify-center bg-navy-950/50 p-4 backdrop-blur-sm"
          onClick={() => settle(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            className="w-full max-w-sm animate-menu-in rounded-2xl bg-white p-6 shadow-lift"
            onClick={(e) => e.stopPropagation()}
          >
            <span
              className={cn(
                "flex h-11 w-11 items-center justify-center rounded-full",
                pending.danger ? "bg-red-50 text-red-600" : "bg-gold-50 text-gold-600"
              )}
            >
              <AlertTriangle className="h-5 w-5" />
            </span>
            <h2 id="confirm-title" className="mt-4 font-display text-lg font-semibold text-navy-900">
              {pending.title}
            </h2>
            {pending.message && <p className="mt-1.5 text-sm text-navy-500">{pending.message}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => settle(false)} className="btn-admin-secondary">
                Cancel
              </button>
              <button
                autoFocus
                onClick={() => settle(true)}
                className={pending.danger ? "btn-admin-danger" : "btn-admin-primary"}
              >
                {pending.confirmLabel ?? "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* Layout primitives                                                   */
/* ------------------------------------------------------------------ */

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-navy-900 sm:text-[1.75rem]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-navy-500">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  message,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  message?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-400">
        <Icon className="h-6 w-6" />
      </span>
      <p className="mt-4 font-medium text-navy-800">{title}</p>
      {message && <p className="mt-1 max-w-sm text-sm text-navy-400">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function SkeletonRows({ count = 4 }: { count?: number }) {
  return (
    <div className="divide-y divide-navy-50">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-5 py-4">
          <div className="h-10 w-10 animate-pulse rounded-lg bg-navy-50" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-1/3 animate-pulse rounded bg-navy-50" />
            <div className="h-3 w-1/5 animate-pulse rounded bg-navy-50/70" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Pill({ tone = "neutral", children }: { tone?: "neutral" | "success" | "warning" | "info"; children: React.ReactNode }) {
  const tones = {
    neutral: "bg-navy-50 text-navy-600 ring-navy-100",
    success: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    warning: "bg-gold-50 text-gold-700 ring-gold-100",
    info: "bg-sky-50 text-sky-700 ring-sky-100",
  };
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset", tones[tone])}>
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Inputs                                                              */
/* ------------------------------------------------------------------ */

/** An accessible on/off switch. Still a real checkbox, so forms read it with `.checked`. */
export function Switch({
  name,
  id,
  defaultChecked,
  checked,
  onChange,
  disabled,
  label,
  description,
}: {
  name?: string;
  id?: string;
  defaultChecked?: boolean;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  description?: string;
}) {
  return (
    <label className={cn("flex cursor-pointer items-start gap-3", disabled && "cursor-wait opacity-60")}>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input
          type="checkbox"
          role="switch"
          name={name}
          id={id}
          defaultChecked={defaultChecked}
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.checked)}
          className="peer sr-only"
        />
        <span className="h-6 w-11 rounded-full bg-navy-200 transition-colors peer-checked:bg-emerald-500 peer-focus-visible:ring-2 peer-focus-visible:ring-gold-500 peer-focus-visible:ring-offset-2" />
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5" />
      </span>
      {(label || description) && (
        <span>
          {label && <span className="block text-sm font-medium text-navy-800">{label}</span>}
          {description && <span className="mt-0.5 block text-xs text-navy-400">{description}</span>}
        </span>
      )}
    </label>
  );
}

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const VIDEO_TYPES = ["video/mp4"];
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // matches the storage bucket limit

export function acceptedTypes(field: FieldConfig) {
  return field.allowVideo ? [...IMAGE_TYPES, ...VIDEO_TYPES] : IMAGE_TYPES;
}

/** Largest file that may be chosen: big photos are allowed because they're shrunk before upload. */
function pickLimit(file: File) {
  return isShrinkable(file) ? MAX_PHOTO_PICK_SIZE : MAX_FILE_SIZE;
}

const isVideoUrl = (url: string) => /\.(mp4|webm|mov)(\?|$)/i.test(url);

/**
 * Drag-and-drop / click-to-choose image field with a live preview.
 * The chosen file lives in a real <input type="file" name={key}>, and a hidden
 * `${key}__remove` input records an explicit "remove", so the form handlers
 * can read everything straight from the form element.
 */
export function ImageField({ field, currentUrl }: { field: FieldConfig; currentUrl?: string | null }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<{ url: string; video: boolean; name?: string } | null>(null);
  const [removed, setRemoved] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const types = acceptedTypes(field);
  const markDirty = useContext(FormDirtyContext);

  useEffect(() => () => {
    if (preview?.name) URL.revokeObjectURL(preview.url);
  }, [preview]);

  const takeFile = (file: File | undefined) => {
    setProblem(null);
    if (!file) return;
    if (!types.includes(file.type)) {
      setProblem(field.allowVideo ? "Use a JPG, PNG, WEBP, GIF or MP4 file." : "Use a JPG, PNG, WEBP or GIF image.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    if (file.size > pickLimit(file)) {
      setProblem(isShrinkable(file) ? "That photo is over 50 MB. Please choose a smaller one." : "That file is over 10 MB. Please choose a smaller one.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    setRemoved(false);
    markDirty();
    setPreview({ url: URL.createObjectURL(file), video: file.type.startsWith("video/"), name: file.name });
  };

  const clearChoice = () => {
    if (inputRef.current) inputRef.current.value = "";
    setPreview(null);
  };

  const markRemoved = (value: boolean) => {
    setRemoved(value);
    markDirty();
  };

  const shown = preview ?? (currentUrl && !removed ? { url: currentUrl, video: isVideoUrl(currentUrl) } : null);

  return (
    <div>
      <input type="hidden" name={`${field.key}__remove`} value={removed ? "1" : ""} />
      <input
        ref={inputRef}
        id={field.key}
        name={field.key}
        type="file"
        accept={types.join(",")}
        className="sr-only"
        onChange={(e) => takeFile(e.target.files?.[0])}
      />

      {shown ? (
        <div className="group relative overflow-hidden rounded-xl border border-navy-100 bg-navy-50/50">
          {shown.video ? (
            <video src={shown.url} className="h-48 w-full object-cover" muted controls />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shown.url} alt="" className="h-48 w-full object-cover" />
          )}
          <div className="flex items-center justify-between gap-2 border-t border-navy-100 bg-white px-3 py-2">
            <p className="truncate text-xs text-navy-500">
              {preview ? <>New: <span className="font-medium text-navy-700">{preview.name}</span> — uploads when you save</> : "Current file"}
            </p>
            <div className="flex shrink-0 gap-1">
              <button type="button" onClick={() => inputRef.current?.click()} className="btn-admin-ghost">
                Replace
              </button>
              {preview ? (
                <button type="button" onClick={clearChoice} className="btn-admin-ghost">
                  <Undo2 className="h-3.5 w-3.5" /> Undo
                </button>
              ) : (
                <button type="button" onClick={() => markRemoved(true)} className="btn-admin-ghost text-red-600 hover:bg-red-50">
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file && inputRef.current) {
              const dt = new DataTransfer();
              dt.items.add(file);
              inputRef.current.files = dt.files;
            }
            takeFile(file);
          }}
          className={cn(
            "flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors",
            dragging ? "border-gold-500 bg-gold-50" : "border-navy-100 bg-navy-50/30 hover:border-navy-200 hover:bg-navy-50/60"
          )}
        >
          <ImagePlus className={cn("h-7 w-7", dragging ? "text-gold-600" : "text-navy-300")} />
          <span className="mt-2 text-sm font-medium text-navy-700">
            Drop a file here or <span className="text-gold-600 underline underline-offset-2">browse</span>
          </span>
          <span className="mt-0.5 text-xs text-navy-400">
            {field.allowVideo ? "JPG, PNG, WEBP, GIF or MP4 · videos up to 10 MB" : "JPG, PNG, WEBP or GIF"} · large photos are resized automatically
          </span>
          {removed && (
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-600">
              The current file will be removed when you save ·
              <span
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation();
                  markRemoved(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.stopPropagation();
                    markRemoved(false);
                  }
                }}
                className="underline"
              >
                keep it
              </span>
            </span>
          )}
        </button>
      )}
      {problem && <p className="mt-1.5 text-xs font-medium text-red-600">{problem}</p>}
    </div>
  );
}

/**
 * Like ImageField, but collects several new files at once: chosen one by one, as a
 * whole folder, or dropped (folders included). The selection is mirrored into the
 * real <input type="file" multiple name={key}>, so the form can read it.
 */
export function MultiImageField({
  field,
  onCountChange,
  initialFiles,
}: {
  field: FieldConfig;
  onCountChange?: (count: number) => void;
  /** Files to start with, e.g. the ones that failed to upload last time. */
  initialFiles?: File[];
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const folderRef = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<{ file: File; url: string }[]>([]);
  const pickedRef = useRef(picked);
  const [dragging, setDragging] = useState(false);
  const [reading, setReading] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const markDirty = useContext(FormDirtyContext);
  const types = acceptedTypes(field);

  useEffect(() => () => pickedRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  // React doesn't know the (non-standard but universally supported) folder attribute.
  useEffect(() => {
    folderRef.current?.setAttribute("webkitdirectory", "");
  }, []);

  const update = (next: { file: File; url: string }[], dirty = true) => {
    const dt = new DataTransfer();
    next.forEach((p) => dt.items.add(p.file));
    if (inputRef.current) inputRef.current.files = dt.files;
    pickedRef.current = next;
    setPicked(next);
    onCountChange?.(next.length);
    if (dirty) markDirty();
  };

  const addFiles = (list: Iterable<File> | ArrayLike<File> | null, dirty = true) => {
    const next = [...pickedRef.current];
    const unsupported: string[] = [];
    const tooBig: string[] = [];
    for (const file of Array.from(list ?? [])) {
      if (isJunkFile(file)) continue;
      if (!types.includes(file.type)) unsupported.push(file.name);
      else if (file.size > pickLimit(file)) tooBig.push(file.name);
      else if (!next.some((p) => p.file.name === file.name && p.file.size === file.size && p.file.lastModified === file.lastModified))
        next.push({ file, url: URL.createObjectURL(file) });
    }
    const list3 = (names: string[]) => names.slice(0, 3).join(", ") + (names.length > 3 ? ` and ${names.length - 3} more` : "");
    const notes = [
      unsupported.length && `${unsupported.length} not a supported type (${list3(unsupported)})`,
      tooBig.length && `${tooBig.length} too large (${list3(tooBig)}; photos up to 50 MB, videos up to 10 MB)`,
    ].filter(Boolean);
    setProblem(notes.length ? `Skipped ${notes.join("; ")}.` : null);
    update(next, dirty);
  };

  useEffect(() => {
    if (initialFiles?.length) addFiles(initialFiles, false);
    // Only on mount: the parent remounts this field to start over.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const removeAt = (index: number) => {
    URL.revokeObjectURL(picked[index].url);
    update(picked.filter((_, i) => i !== index));
  };

  const clearAll = () => {
    picked.forEach((p) => URL.revokeObjectURL(p.url));
    setProblem(null);
    update([]);
  };

  const photos = picked.filter((p) => !p.file.type.startsWith("video/")).length;
  const videos = picked.length - photos;
  const summary = [photos && `${photos} photo${photos === 1 ? "" : "s"}`, videos && `${videos} video${videos === 1 ? "" : "s"}`]
    .filter(Boolean)
    .join(" and ");

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false);
      }}
      onDrop={async (e) => {
        e.preventDefault();
        setDragging(false);
        setReading(true);
        try {
          addFiles(await filesFromDrop(e.dataTransfer));
        } catch {
          setProblem("Couldn't read the dropped files. Try the buttons instead.");
        } finally {
          setReading(false);
        }
      }}
    >
      <input
        ref={inputRef}
        id={field.key}
        name={field.key}
        type="file"
        multiple
        accept={types.join(",")}
        className="sr-only"
        onChange={(e) => {
          // The input holds the whole selection, so only add the newly chosen files.
          const chosen = Array.from(e.target.files ?? []);
          update(pickedRef.current, false);
          addFiles(chosen);
        }}
      />
      {/* No name: the folder's files are copied into the input above. */}
      <input
        ref={folderRef}
        type="file"
        multiple
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          addFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {picked.length > 0 && (
        <>
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-medium text-navy-700">{summary} selected</span>
            <button type="button" onClick={clearAll} className="font-medium text-navy-400 underline hover:text-red-600">
              Clear all
            </button>
          </div>
          <ul className="mb-3 grid max-h-80 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4">
            {picked.map((p, i) => (
              <li key={p.url} className="relative aspect-square overflow-hidden rounded-lg border border-navy-100 bg-navy-50" title={p.file.name}>
                {p.file.type.startsWith("video/") ? (
                  <video src={p.url} className="h-full w-full object-cover" muted preload="metadata" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.url} alt={p.file.name} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                )}
                <button
                  type="button"
                  onClick={() => removeAt(i)}
                  className="absolute right-1 top-1 rounded-full bg-navy-950/70 p-1 text-white hover:bg-red-600"
                  aria-label={`Remove ${p.file.name}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <div
        className={cn(
          "flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 text-center transition-colors",
          picked.length ? "py-4" : "py-7",
          dragging ? "border-gold-500 bg-gold-50" : "border-navy-100 bg-navy-50/30"
        )}
      >
        <ImagePlus className={cn("h-7 w-7", dragging ? "text-gold-600" : "text-navy-300")} />
        <span className="mt-2 text-sm font-medium text-navy-700">
          {reading ? "Reading files…" : picked.length ? "Add more, or drop files or folders here" : "Drop photos or whole folders here"}
        </span>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => inputRef.current?.click()} className="btn-admin-secondary">
            <ImagePlus className="h-4 w-4" /> Choose files
          </button>
          <button type="button" onClick={() => folderRef.current?.click()} className="btn-admin-secondary">
            <FolderOpen className="h-4 w-4" /> Choose a folder
          </button>
        </div>
        <span className="mt-3 text-xs text-navy-400">
          {field.allowVideo ? "JPG, PNG, WEBP, GIF or MP4" : "JPG, PNG, WEBP or GIF"} · large photos are resized automatically
          {field.allowVideo ? " · videos up to 10 MB" : ""}
        </span>
      </div>
      {problem && <p className="mt-1.5 text-xs font-medium text-red-600">{problem}</p>}
    </div>
  );
}

/** Renders the right uncontrolled input for a field, named by its key. */
export function FieldInput({
  field,
  value,
  relationOptions,
}: {
  field: FieldConfig;
  value: unknown;
  relationOptions?: Option[];
}) {
  const common = {
    id: field.key,
    name: field.key,
    required: field.required,
    placeholder: field.placeholder,
    className: "field",
  };

  switch (field.type) {
    case "image":
      return <ImageField field={field} currentUrl={value as string | null} />;
    case "boolean":
      return <Switch name={field.key} id={field.key} defaultChecked={Boolean(value)} label={field.label} description={field.helpText} />;
    case "textarea":
      return <textarea {...common} rows={field.rows ?? 5} defaultValue={(value as string) ?? ""} className="field resize-y leading-relaxed" />;
    case "select":
      return (
        <select {...common} defaultValue={value != null ? String(value) : field.options?.[0]?.value}>
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    case "relation":
      return (
        <select {...common} defaultValue={(value as string) ?? ""}>
          <option value="">— None —</option>
          {relationOptions?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    case "datetime":
      return <input {...common} type="datetime-local" defaultValue={toLocalInputValue(value as string)} />;
    case "date":
      return <input {...common} type="date" defaultValue={(value as string)?.slice(0, 10) ?? ""} />;
    case "time":
      return <input {...common} type="time" defaultValue={(value as string)?.slice(0, 5) ?? ""} />;
    case "number":
      return <input {...common} type="number" defaultValue={(value as number) ?? ""} />;
    case "url":
      return <input {...common} type="url" inputMode="url" defaultValue={(value as string) ?? ""} placeholder={field.placeholder ?? "https://"} />;
    case "email":
      return <input {...common} type="email" defaultValue={(value as string) ?? ""} />;
    default:
      return <input {...common} type="text" defaultValue={(value as string) ?? ""} />;
  }
}

/** Label + input + help text, laid out consistently. */
export function FieldRow({ field, value, relationOptions }: { field: FieldConfig; value: unknown; relationOptions?: Option[] }) {
  if (field.type === "boolean") {
    return (
      <div className={cn("rounded-xl border border-navy-100 bg-navy-50/30 px-4 py-3.5", field.width === "half" ? "sm:col-span-1" : "sm:col-span-2")}>
        <FieldInput field={field} value={value} />
      </div>
    );
  }
  return (
    <div className={field.width === "half" ? "sm:col-span-1" : "sm:col-span-2"}>
      <label htmlFor={field.key} className="field-label">
        {field.label}
        {field.required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      <FieldInput field={field} value={value} relationOptions={relationOptions} />
      {field.helpText && <p className="mt-1.5 text-xs leading-relaxed text-navy-400">{field.helpText}</p>}
    </div>
  );
}

/** Date and time inputs show Nürnberg time, whatever the admin's computer is set to. */
export function toLocalInputValue(iso?: string | null): string {
  if (!iso || isNaN(new Date(iso).getTime())) return "";
  return isoToBerlinInput(iso);
}
