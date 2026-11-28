"use client";

import { useLang } from "@/lib/i18n/client";

export default function NotFoundText() {
  const de = useLang() === "de";
  return (
    <>
      <h1 className="mt-4 font-display text-4xl font-semibold text-navy-900">{de ? "Seite nicht gefunden" : "Page not found"}</h1>
      <p className="mt-3 max-w-md text-navy-500">
        {de ? "Diese Seite gibt es nicht (mehr). Vielleicht hilft dir die Startseite weiter." : "This page doesn't exist. The homepage might help you find what you're looking for."}
      </p>
    </>
  );
}
