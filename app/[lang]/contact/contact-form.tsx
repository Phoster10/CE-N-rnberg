"use client";

import { useActionState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { submitContactMessage, type ContactFormState } from "./actions";
import { Button } from "@/components/ui/button";
import { Link, useLang } from "@/lib/i18n/client";

const initialState: ContactFormState = { success: false, message: "" };

const text = {
  en: {
    sent: "Message sent",
    heading: "Send us a message",
    reply: "We usually reply within a day or two.",
    name: "Your Name",
    namePlaceholder: "Enter your name",
    email: "Your Email",
    message: "Your Message",
    messagePlaceholder: "How can we help?",
    sending: "Sending...",
    send: "Send Message",
    privacyLead: "We only use your details to reply to you. See our",
    privacy: "privacy policy",
  },
  de: {
    sent: "Nachricht gesendet",
    heading: "Schick uns eine Nachricht",
    reply: "Wir antworten meist innerhalb von ein, zwei Tagen.",
    name: "Dein Name",
    namePlaceholder: "Gib deinen Namen ein",
    email: "Deine E-Mail",
    message: "Deine Nachricht",
    messagePlaceholder: "Wie können wir dir helfen?",
    sending: "Wird gesendet...",
    send: "Nachricht senden",
    privacyLead: "Wir nutzen deine Angaben nur, um dir zu antworten. Mehr in unserer",
    privacy: "Datenschutzerklärung",
  },
};

export default function ContactForm() {
  const lang = useLang();
  const t = text[lang];
  const [state, formAction, pending] = useActionState(submitContactMessage, initialState);

  if (state.success) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-4xl border border-navy-100/70 bg-white p-12 text-center shadow-lift">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-600">
          <CheckCircle2 className="h-8 w-8" />
        </span>
        <h2 className="mt-6 font-display text-3xl font-semibold text-navy-900">{t.sent}</h2>
        <p role="status" className="mt-3 max-w-sm text-navy-500">
          {state.message}
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5 rounded-4xl border border-navy-100/70 bg-white p-8 shadow-lift sm:p-10">
      <input type="hidden" name="lang" value={lang} />
      <div>
        <h2 className="font-display text-3xl font-semibold text-navy-900">{t.heading}</h2>
        <p className="mt-2 text-navy-500">{t.reply}</p>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="field-label">
            {t.name}
          </label>
          <input id="c-name" name="name" required maxLength={200} autoComplete="name" className="field" placeholder={t.namePlaceholder} />
        </div>
        <div>
          <label htmlFor="c-email" className="field-label">
            {t.email}
          </label>
          <input id="c-email" name="email" type="email" required maxLength={200} autoComplete="email" className="field" placeholder="you@example.com" />
        </div>
      </div>
      <div>
        <label htmlFor="c-message" className="field-label">
          {t.message}
        </label>
        <textarea id="c-message" name="message" required maxLength={3000} rows={6} className="field resize-none" placeholder={t.messagePlaceholder} />
      </div>
      <p className="text-xs leading-relaxed text-navy-400">
        {t.privacyLead}{" "}
        <Link href="/privacy" className="font-medium text-navy-600 underline underline-offset-2">
          {t.privacy}
        </Link>
        .
      </p>
      <Button type="submit" disabled={pending} size="lg" className="w-full">
        {pending ? t.sending : t.send} <Send className="h-4 w-4" />
      </Button>
      {state.message && (
        <p role="status" className="text-sm font-medium text-red-600">
          {state.message}
        </p>
      )}
    </form>
  );
}
