"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const messages = {
  en: {
    name: "Please enter your name.",
    email: "Please enter a valid email.",
    message: "Please enter a message.",
    check: "Please check the form and try again.",
    failed: "Something went wrong. Please try again in a moment.",
    thanks: "Thanks for reaching out — we'll get back to you soon.",
  },
  de: {
    name: "Bitte gib deinen Namen ein.",
    email: "Bitte gib eine gültige E-Mail-Adresse ein.",
    message: "Bitte schreib eine Nachricht.",
    check: "Bitte überprüfe das Formular und versuche es erneut.",
    failed: "Etwas ist schiefgelaufen. Bitte versuche es gleich noch einmal.",
    thanks: "Danke für deine Nachricht – wir melden uns bald bei dir.",
  },
};

export type ContactFormState = { success: boolean; message: string };

export async function submitContactMessage(_prev: ContactFormState, formData: FormData): Promise<ContactFormState> {
  const t = messages[formData.get("lang") === "de" ? "de" : "en"];
  const schema = z.object({
    name: z.string().trim().min(1, t.name).max(200),
    email: z.string().trim().email(t.email).max(200),
    message: z.string().trim().min(1, t.message).max(3000),
  });

  const parsed = schema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? t.check };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("contact_messages").insert(parsed.data);

  if (error) return { success: false, message: t.failed };
  return { success: true, message: t.thanks };
}
