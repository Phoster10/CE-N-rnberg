import type { SupabaseClient } from "@supabase/supabase-js";
import { acceptedTypes, MAX_FILE_SIZE, type FieldConfig } from "@/components/admin/admin-ui";

type Row = Record<string, unknown>;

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
    else payload[field.key] = el.value.trim() === "" ? null : el.value;
  }

  for (const field of fields.filter((f) => f.type === "image")) {
    const fileInput = form.elements.namedItem(field.key) as HTMLInputElement | null;
    const removeInput = form.elements.namedItem(`${field.key}__remove`) as HTMLInputElement | null;
    const file = fileInput?.files?.[0];

    if (file) {
      if (!acceptedTypes(field).includes(file.type)) throw new Error(`"${field.label}" must be a JPG, PNG, WEBP or GIF file.`);
      if (file.size > MAX_FILE_SIZE) throw new Error(`"${field.label}" is over 10 MB.`);
      const bucket = field.bucket ?? "public-media";
      const path = `${table}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
      const { error } = await supabase.storage.from(bucket).upload(path, file);
      if (error) throw new Error(`Upload failed: ${error.message}`);
      payload[field.key] = supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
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
