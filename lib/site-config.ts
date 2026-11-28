export const siteConfig = {
  name: "Christ Embassy Nürnberg",
  tagline: "A Place of Love, Faith & God's Presence",
  description:
    "Christ Embassy Nürnberg is a dynamic, Christ-centered church committed to winning souls, building believers, and raising leaders through the Word of God.",
  url: "https://christembassy-nuernberg.de",
  address: {
    line1: "Thomas-Mann-Straße 60",
    line2: "90471 Nürnberg, Germany",
    full: "Thomas-Mann-Straße 60, 90471 Nürnberg, Germany",
  },
  // Several numbers are separated by commas.
  phone: "0151 42024914, 0176 34187988, 0170 562369",
  email: "info@christembassy-nuernberg.de",
  social: {
    youtube: "https://youtube.com",
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
  },
  giveUrl: "#",
  zoomLink: "",
  mapEmbedSrc:
    "https://www.google.com/maps?q=Thomas-Mann-Stra%C3%9Fe+60,+90471+N%C3%BCrnberg,+Germany&output=embed",
  mapDirectionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=Thomas-Mann-Stra%C3%9Fe+60,+90471+N%C3%BCrnberg,+Germany",
} as const;

/** Splits the phone setting ("0151 4202…, 0176 …") into numbers to show and dial. */
export function parsePhones(raw: string | null | undefined): { display: string; tel: string }[] {
  return (raw ?? "")
    .split(/[,;\n]+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((display) => {
      const digits = display.replace(/[^\d+]/g, "");
      // German numbers written with a leading 0 are dialled as +49 from anywhere.
      const tel = digits.startsWith("+") ? digits : digits.startsWith("00") ? `+${digits.slice(2)}` : digits.startsWith("0") ? `+49${digits.slice(1)}` : digits;
      return { display, tel };
    });
}

/**
 * Details for the Impressum (§ 5 DDG, § 18 MStV). Lines left as null are not
 * shown, so fill these in with the church's real details.
 */
export const legal: {
  /** Full legal name, e.g. "Christ Embassy Nürnberg e.V.". */
  legalName: string | null;
  /** Who legally represents the church, e.g. "Pastor Jane Doe (1. Vorsitzende)". */
  representedBy: string | null;
  /** Register entry, e.g. "Vereinsregister, Amtsgericht Nürnberg, VR 12345". */
  register: string | null;
  /** Person responsible for the content under § 18 Abs. 2 MStV (name; address defaults to the church). */
  contentResponsible: string | null;
  /** VAT ID, only if the church has one. */
  vatId: string | null;
} = {
  legalName: null,
  representedBy: null,
  register: null,
  contentResponsible: null,
  vatId: null,
};
