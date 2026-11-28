"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const messages = {
  en: {
    request: "Please enter your prayer request.",
    email: "Please enter a valid email, or leave it empty.",
    consent: "Please confirm that our prayer team may read your request.",
    check: "Please check the form and try again.",
    failed: "Something went wrong. Please try again in a moment.",
    received: "Your prayer request has been received. Our prayer team will stand with you.",
    receivedWall: "Your prayer request has been received. Our prayer team will stand with you, and once we've read it, it will appear on the prayer wall.",
  },
  de: {
    request: "Bitte schreib dein Gebetsanliegen.",
    email: "Bitte gib eine gültige E-Mail-Adresse ein oder lass das Feld leer.",
    consent: "Bitte bestätige, dass unser Gebetsteam dein Anliegen lesen darf.",
    check: "Bitte überprüfe das Formular und versuche es erneut.",
    failed: "Etwas ist schiefgelaufen. Bitte versuche es gleich noch einmal.",
    received: "Dein Gebetsanliegen ist angekommen. Unser Gebetsteam steht dir im Gebet bei.",
    receivedWall: "Dein Gebetsanliegen ist angekommen. Unser Gebetsteam steht dir im Gebet bei. Sobald wir es gelesen haben, erscheint es auf der Gebetswand.",
  },
};

export type PrayerFormState = { success: boolean; message: string };

export async function submitPrayerRequest(_prev: PrayerFormState, formData: FormData): Promise<PrayerFormState> {
  const t = messages[formData.get("lang") === "de" ? "de" : "en"];
  const schema = z.object({
    name: z.string().trim().max(200).optional().or(z.literal("")),
    email: z.string().trim().email(t.email).max(200).optional().or(z.literal("")),
    request: z.string().trim().min(1, t.request).max(2000),
    // The request reveals religious beliefs (and often health), so storing it needs explicit consent.
    consent: z.literal("on", { errorMap: () => ({ message: t.consent }) }),
    wall: z.boolean(),
    showName: z.boolean(),
  });

  const parsed = schema.safeParse({
    name: formData.get("name") ?? "",
    email: formData.get("email") ?? "",
    request: formData.get("request"),
    consent: formData.get("consent"),
    wall: formData.get("wall") === "on",
    showName: formData.get("wall") === "on" && formData.get("show_name") === "on",
  });

  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? t.check };
  }

  const { name, email, request, wall, showName } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.from("prayer_requests").insert({
    name: name || null,
    email: email || null,
    request,
    // "public" now strictly means the person agreed to the prayer wall.
    visibility: wall ? "public" : "private",
    wall_consent: wall,
    wall_show_name: showName,
  });

  if (error) return { success: false, message: t.failed };
  return { success: true, message: wall ? t.receivedWall : t.received };
}
