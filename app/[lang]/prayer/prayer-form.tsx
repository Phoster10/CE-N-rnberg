"use client";

import { useActionState, useState } from "react";
import { HandHeart, Users } from "lucide-react";
import { submitPrayerRequest, type PrayerFormState } from "./actions";
import { Button } from "@/components/ui/button";
import { Link, useLang } from "@/lib/i18n/client";

const initialState: PrayerFormState = { success: false, message: "" };

const text = {
  en: {
    praying: "We're praying with you",
    seeWall: "Visit the prayer wall",
    heading: "Share your request",
    optional: "Your name and email are optional.",
    name: "Your Name",
    email: "Email",
    optionalPlaceholder: "Optional",
    request: "Your Prayer Request",
    requestPlaceholder: "Share what's on your heart...",
    wall: "Also share it on the prayer wall",
    wallText: "So our church family can pray with you too. We read every request first, and your email is never shown.",
    showName: "Show my first name",
    showNameText: "Otherwise it appears as “Anonymous”.",
    consentLead: "I agree that Christ Embassy Nürnberg stores my request and that our prayer team reads it.",
    consentPrivacy: "Privacy policy",
    submitting: "Submitting...",
    submit: "Submit Prayer Request",
  },
  de: {
    praying: "Wir beten mit dir",
    seeWall: "Zur Gebetswand",
    heading: "Teile dein Anliegen",
    optional: "Name und E-Mail sind freiwillig.",
    name: "Dein Name",
    email: "E-Mail",
    optionalPlaceholder: "Freiwillig",
    request: "Dein Gebetsanliegen",
    requestPlaceholder: "Was liegt dir auf dem Herzen?",
    wall: "Auch auf der Gebetswand teilen",
    wallText: "Damit auch unsere Gemeindefamilie für dich beten kann. Wir lesen jedes Anliegen vorher, und deine E-Mail wird nie angezeigt.",
    showName: "Meinen Vornamen anzeigen",
    showNameText: "Sonst erscheint es als „Anonym“.",
    consentLead: "Ich bin einverstanden, dass Christ Embassy Nürnberg mein Anliegen speichert und unser Gebetsteam es liest.",
    consentPrivacy: "Datenschutzerklärung",
    submitting: "Wird gesendet...",
    submit: "Gebetsanliegen senden",
  },
};

export default function PrayerForm() {
  const lang = useLang();
  const t = text[lang];
  const [state, formAction, pending] = useActionState(submitPrayerRequest, initialState);
  const [wall, setWall] = useState(false);

  if (state.success) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-4xl border border-navy-100/70 bg-white p-12 text-center shadow-lift">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gold-gradient text-navy-950 shadow-glow">
          <HandHeart className="h-8 w-8" />
        </span>
        <h2 className="mt-6 font-display text-3xl font-semibold text-navy-900">{t.praying}</h2>
        <p role="status" className="mt-3 max-w-sm text-navy-500">
          {state.message}
        </p>
        <Button href="/prayer-wall" variant="light" className="mt-8">
          <Users className="h-4 w-4" /> {t.seeWall}
        </Button>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5 rounded-4xl border border-navy-100/70 bg-white p-8 shadow-lift sm:p-10">
      <input type="hidden" name="lang" value={lang} />
      <div>
        <h2 className="font-display text-3xl font-semibold text-navy-900">{t.heading}</h2>
        <p className="mt-2 text-navy-500">{t.optional}</p>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="field-label">
            {t.name}
          </label>
          <input id="name" name="name" maxLength={200} autoComplete="name" className="field" placeholder={t.optionalPlaceholder} />
        </div>
        <div>
          <label htmlFor="email" className="field-label">
            {t.email}
          </label>
          <input id="email" name="email" type="email" maxLength={200} autoComplete="email" className="field" placeholder={t.optionalPlaceholder} />
        </div>
      </div>
      <div>
        <label htmlFor="request" className="field-label">
          {t.request}
        </label>
        <textarea id="request" name="request" required maxLength={2000} rows={6} className="field resize-none" placeholder={t.requestPlaceholder} />
      </div>

      <div className="rounded-2xl border border-navy-100 p-4 transition-colors has-[:checked]:border-gold-400 has-[:checked]:bg-gold-50/50">
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" name="wall" checked={wall} onChange={(e) => setWall(e.target.checked)} className="mt-1 h-4 w-4 accent-gold-500" />
          <span>
            <span className="flex items-center gap-1.5 text-sm font-semibold text-navy-900">
              <Users className="h-3.5 w-3.5" /> {t.wall}
            </span>
            <span className="mt-0.5 block text-xs leading-relaxed text-navy-500">{t.wallText}</span>
          </span>
        </label>
        {wall && (
          <label className="ml-7 mt-3 flex cursor-pointer items-start gap-3 border-t border-gold-200/70 pt-3">
            <input type="checkbox" name="show_name" className="mt-1 h-4 w-4 accent-gold-500" />
            <span>
              <span className="block text-sm font-medium text-navy-800">{t.showName}</span>
              <span className="block text-xs text-navy-500">{t.showNameText}</span>
            </span>
          </label>
        )}
      </div>

      <label className="flex cursor-pointer items-start gap-3 text-sm text-navy-600">
        <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 shrink-0 accent-gold-500" />
        <span>
          {t.consentLead}{" "}
          <Link href="/privacy" className="font-medium text-navy-800 underline underline-offset-2">
            {t.consentPrivacy}
          </Link>
        </span>
      </label>

      <Button type="submit" disabled={pending} size="lg" className="w-full">
        {pending ? t.submitting : t.submit}
      </Button>

      {state.message && (
        <p role="status" className="text-sm font-medium text-red-600">
          {state.message}
        </p>
      )}
    </form>
  );
}
