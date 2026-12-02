import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { fetchTodayRhapsody, RHAPSODY_SOURCE_URL } from "@/lib/rhapsody-source";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Saves today's Rhapsody of Realities (English + German) into rhapsody_entries.
 * Called daily by Vercel Cron (see vercel.json), which sends
 * `Authorization: Bearer $CRON_SECRET`. Safe to call repeatedly: it only fills
 * fields that are still empty, so an admin's edits are never overwritten and
 * a later run can add the German text if it wasn't out yet.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let day;
  try {
    day = await fetchTodayRhapsody();
  } catch (error) {
    console.error("Rhapsody sync: could not read the source", error);
    return Response.json({ error: `Could not read ${RHAPSODY_SOURCE_URL}: ${(error as Error).message}` }, { status: 502 });
  }

  const fetched: Record<string, string | null> = {
    title: day.en.title,
    scripture_reference: day.en.scripture,
    body: day.en.body,
    prayer_label: day.en.prayerLabel,
    prayer: day.en.prayer,
    further_study: day.en.furtherStudy,
    cover_image_url: day.en.imageUrl,
    title_de: day.de?.title ?? null,
    scripture_reference_de: day.de?.scripture ?? null,
    body_de: day.de?.body ?? null,
    prayer_label_de: day.de?.prayerLabel ?? null,
    prayer_de: day.de?.prayer ?? null,
    further_study_de: day.de?.furtherStudy ?? null,
  };

  const supabase = createAdminClient();
  const { data: existing, error: readError } = await supabase
    .from("rhapsody_entries")
    .select("*")
    .eq("entry_date", day.date)
    .maybeSingle();
  if (readError) return dbError(readError);

  let action: "created" | "filled" | "unchanged";
  if (!existing) {
    const { error } = await supabase.from("rhapsody_entries").insert({ entry_date: day.date, ...fetched });
    if (error) return dbError(error);
    action = "created";
  } else {
    const missing = Object.fromEntries(
      Object.entries(fetched).filter(([key, value]) => value && !String((existing as Record<string, unknown>)[key] ?? "").trim())
    );
    if (Object.keys(missing).length === 0) {
      action = "unchanged";
    } else {
      const { error } = await supabase.from("rhapsody_entries").update(missing).eq("id", existing.id);
      if (error) return dbError(error);
      action = "filled";
    }
  }

  if (action !== "unchanged") {
    revalidatePath("/[lang]", "layout");
    revalidatePath("/", "layout");
  }
  return Response.json({ date: day.date, action, german: Boolean(day.de), title: day.en.title });
}

function dbError(error: { message: string }) {
  console.error("Rhapsody sync: database error", error);
  return Response.json({ error: error.message }, { status: 500 });
}
