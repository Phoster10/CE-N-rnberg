"use client";

import { useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { clearEmbedConsent } from "@/components/consent-embed";
import { useLang } from "@/lib/i18n/client";

/** Withdraws the "Always allow" choice for Google Maps and Facebook videos in this browser. */
export default function ResetEmbedConsent() {
  const de = useLang() === "de";
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        clearEmbedConsent();
        setDone(true);
      }}
      className="mt-4 inline-flex items-center gap-2 rounded-full border border-navy-200 px-5 py-2.5 text-sm font-semibold text-navy-800 transition-colors hover:bg-navy-50"
    >
      {done ? <Check className="h-4 w-4 text-emerald-600" /> : <RotateCcw className="h-4 w-4" />}
      {done
        ? de
          ? "Erledigt – Karten und Videos fragen wieder nach"
          : "Done — maps and videos will ask again"
        : de
          ? "Einwilligung für Karten und Videos widerrufen"
          : "Withdraw consent for maps and videos"}
    </button>
  );
}
