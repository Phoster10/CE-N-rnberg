import type { Locale } from "@/lib/i18n";

/**
 * Ministries shown until any are added in the admin panel. `match` is the
 * English name, used to pick a fitting icon and stock photo in either language.
 */
const ministries = {
  en: [
    { id: "1", match: "Children's Ministry", name: "Children's Ministry", description: "Raising children in the love and knowledge of God." },
    { id: "2", match: "Teens Ministry", name: "Teens Ministry", description: "Empowering teenagers to live for Christ." },
    { id: "3", match: "Youth Ministry", name: "Youth Ministry", description: "Building passionate young people for God." },
    { id: "6", match: "Women's Fellowship", name: "Women's Fellowship", description: "Empowering women to fulfil their destiny." },
    { id: "7", match: "Choir", name: "Choir", description: "Leading hearts in worship and praise." },
    { id: "8", match: "Media Team", name: "Media Team", description: "Spreading the Gospel through media." },
    { id: "9", match: "Evangelism Team", name: "Evangelism Team", description: "Taking the Gospel to our world." },
  ],
  de: [
    { id: "1", match: "Children's Ministry", name: "Kinderdienst", description: "Kinder in der Liebe und Erkenntnis Gottes großziehen." },
    { id: "2", match: "Teens Ministry", name: "Teens", description: "Teenager stärken, für Christus zu leben." },
    { id: "3", match: "Youth Ministry", name: "Jugend", description: "Junge Menschen mit Leidenschaft für Gott." },
    { id: "6", match: "Women's Fellowship", name: "Frauenkreis", description: "Frauen ermutigen, ihre Bestimmung zu leben." },
    { id: "7", match: "Choir", name: "Chor", description: "Herzen in Anbetung und Lobpreis führen." },
    { id: "8", match: "Media Team", name: "Medienteam", description: "Das Evangelium über die Medien verbreiten." },
    { id: "9", match: "Evangelism Team", name: "Evangelisationsteam", description: "Das Evangelium zu den Menschen bringen." },
  ],
};

export function fallbackMinistries(lang: Locale) {
  return ministries[lang].map((m) => ({ ...m, image_url: null as string | null }));
}

/** Today's Rhapsody when no entry has been added for today. */
export const fallbackRhapsody = {
  en: {
    title: "Your Life Is Hid With Christ In God",
    scripture: "Colossians 3:3",
    body: "For ye are dead, and your life is hid with Christ in God. Today's reading reminds us of our new identity in Christ.",
  },
  de: {
    title: "Dein Leben ist mit Christus in Gott verborgen",
    scripture: "Kolosser 3,3",
    body: "Denn ihr seid gestorben, und euer Leben ist verborgen mit Christus in Gott. Die heutige Andacht erinnert uns an unsere neue Identität in Christus.",
  },
};
