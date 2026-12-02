import type { SupabaseClient } from "@supabase/supabase-js";
import { berlinInputToIso } from "@/lib/schedule";
import { acceptedTypes, MAX_FILE_SIZE, type FieldConfig } from "@/components/admin/admin-ui";
import { shrinkImage } from "@/components/admin/media-prep";

type Row = Record<string, unknown>;

/**
 * Validates and uploads one file, returning its storage location and public URL.
 * Big photos are scaled down first, which makes uploads (and the site) much faster.
 */
export async function uploadFile({
  file: original,
  field,
  supabase,
  table,
}: {
  file: File;
  field: FieldConfig;
  supabase: SupabaseClient;
  table: string;
}) {
  if (!acceptedTypes(field).includes(original.type)) throw new Error(`"${original.name}" is not a supported file type.`);
  const file = await shrinkImage(original);
  if (file.size > MAX_FILE_SIZE) throw new Error(`"${original.name}" is over 10 MB.`);
  const bucket = field.bucket ?? "public-media";
  const path = `${table}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
  // Every upload gets a new path, so browsers may cache it for a year.
  const { error } = await supabase.storage.from(bucket).upload(path, file, { cacheControl: "31536000", contentType: file.type });
  if (error) throw new Error(`Upload of "${file.name}" failed: ${error.message}`);
  return { bucket, path, url: supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl };
}

/**
 * Builds the row to save from a form whose inputs are named after field keys.
 * Image fields: a newly chosen file is uploaded and wins; otherwise an explicit
 * "remove" clears the column; otherwise the existing value is left untouched.
 * Throws an Error with a friendly message if anything goes wrong.
 */
export async function buildPayload({
  form,
  fields,
  supabase,
  table,
}: {
  form: HTMLFormElement;
  fields: FieldConfig[];
  supabase: SupabaseClient;
  table: string;
}): Promise<Row> {
  const payload: Row = {};

  for (const field of fields) {
    if (field.type === "image") continue;
    const el = form.elements.namedItem(field.key) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null;
    if (!el) continue;
    if (field.type === "boolean") payload[field.key] = (el as HTMLInputElement).checked;
    else if (field.type === "number") {
      // Leave blank numbers out so the database default (e.g. sort order 0) applies.
      if (el.value !== "") payload[field.key] = Number(el.value);
    }
    else if (field.type === "datetime") payload[field.key] = el.value ? berlinInputToIso(el.value) : null;
    else payload[field.key] = el.value.trim() === "" ? null : el.value;
  }

  for (const field of fields.filter((f) => f.type === "image")) {
    const fileInput = form.elements.namedItem(field.key) as HTMLInputElement | null;
    const removeInput = form.elements.namedItem(`${field.key}__remove`) as HTMLInputElement | null;
    const file = fileInput?.files?.[0];

    if (file) {
      payload[field.key] = (await uploadFile({ file, field, supabase, table })).url;
    } else if (removeInput?.value === "1") {
      payload[field.key] = null;
    }
  }

  return payload;
}

/** Loads {label, value} options for every "relation" field in the list. */
export async function loadRelationOptions(supabase: SupabaseClient, fields: FieldConfig[]) {
  const result: Record<string, { label: string; value: string }[]> = {};
  await Promise.all(
    fields
      .filter((f) => f.type === "relation" && f.relation)
      .map(async (f) => {
        const { table, labelKey } = f.relation!;
        const { data } = await supabase.from(table).select(`id, ${labelKey}`).order(labelKey);
        result[f.key] = ((data ?? []) as unknown as Row[]).map((r) => ({ value: String(r.id), label: String(r[labelKey] ?? "Untitled") }));
      })
  );
  return result;
}
