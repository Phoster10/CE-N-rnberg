import type { Locale } from "@/lib/i18n";

export type NavLink = { label: string; href: string; description?: string };
export type NavItem = NavLink | { label: string; children: NavLink[] };

const en = {
  days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  /** Plural weekday for "every Sunday" style labels. */
  daysPlural: ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"],
  home: "Home",
  give: "Give",
  planYourVisit: "Plan Your Visit",
  planAVisit: "Plan a Visit",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  mainNavigation: "Main navigation",
  homeLink: "Christ Embassy Nürnberg — home",
  breadcrumb: "Breadcrumb",
  language: { label: "Language", switchTo: "Deutsch", switchToShort: "DE", hint: "Diese Seite auf Deutsch" },
  nav: [
    { label: "Home", href: "/" },
    {
      label: "Connect",
      children: [
        { label: "About Us", href: "/about", description: "Our story, vision and beliefs" },
        { label: "New Here?", href: "/new-here", description: "What to expect on your first visit" },
        { label: "Visit Us", href: "/visit", description: "Service times, location & directions" },
        { label: "Ministries", href: "/ministries", description: "Find your place to grow and serve" },
      ],
    },
    { label: "Events", href: "/events" },
    {
      label: "Media",
      children: [
        { label: "Watch Online", href: "/watch", description: "Join our services live from anywhere" },
        { label: "Rhapsody of Realities", href: "/rhapsody", description: "Today's daily devotional" },
        { label: "Testimonies", href: "/testimonies", description: "Stories of God's goodness" },
        { label: "Gallery", href: "/gallery", description: "Moments from our church family" },
      ],
    },
    {
      label: "Prayer",
      children: [
        { label: "Prayer Request", href: "/prayer", description: "Let our prayer team stand with you" },
        { label: "Prayer Wall", href: "/prayer-wall", description: "Pray for one another" },
      ],
    },
    { label: "Contact", href: "/contact" },
  ] as NavItem[],
  footer: {
    statementLead: "A church for the city",
    statementAccent: "and the nations.",
    planYourVisit: "Plan your visit",
    tagline: "A place of love, faith and God's presence.",
    joinUs: "Join Us",
    groups: [
      {
        title: "Connect",
        links: [
          { label: "About Us", href: "/about" },
          { label: "New Here?", href: "/new-here" },
          { label: "Visit Us", href: "/visit" },
          { label: "Ministries", href: "/ministries" },
          { label: "Events", href: "/events" },
        ],
      },
      {
        title: "Grow",
        links: [
          { label: "Watch Online", href: "/watch" },
          { label: "Rhapsody of Realities", href: "/rhapsody" },
          { label: "Testimonies", href: "/testimonies" },
          { label: "Gallery", href: "/gallery" },
          { label: "Prayer Request", href: "/prayer" },
          { label: "Prayer Wall", href: "/prayer-wall" },
          { label: "Give", href: "/give" },
        ],
      },
    ],
    rights: "All rights reserved.",
    privacy: "Privacy Policy",
    impressum: "Legal Notice",
    adminLogin: "Admin Login",
  },
  embed: {
    mapTitle: "Map",
    mapText: "The map is provided by Google. Loading it sends data such as your IP address to Google.",
    videoTitle: "Live video",
    videoText: "The live stream is provided by Facebook. Playing it here sends data such as your IP address to Facebook.",
    load: "Load",
    loadMap: "Show map",
    loadVideo: "Play here",
    remember: "Always allow",
    privacyLink: "Privacy policy",
    directions: "Tap for directions",
    directionsLabel: "Get directions to Christ Embassy Nürnberg (opens Google Maps)",
    mapFrameTitle: "Christ Embassy Nürnberg location map",
  },
  calendar: {
    add: "Add to calendar",
    google: "Google Calendar",
    ics: "Apple / Outlook (.ics)",
    allTimes: "all times",
  },
};

export type Common = typeof en;

const de: Common = {
  days: ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"],
  daysPlural: ["Sonntags", "Montags", "Dienstags", "Mittwochs", "Donnerstags", "Freitags", "Samstags"],
  home: "Start",
  give: "Spenden",
  planYourVisit: "Besuch planen",
  planAVisit: "Besuch planen",
  openMenu: "Menü öffnen",
  closeMenu: "Menü schließen",
  mainNavigation: "Hauptnavigation",
  homeLink: "Christ Embassy Nürnberg – Startseite",
  breadcrumb: "Brotkrumen-Navigation",
  language: { label: "Sprache", switchTo: "English", switchToShort: "EN", hint: "View this page in English" },
  nav: [
    { label: "Start", href: "/" },
    {
      label: "Gemeinde",
      children: [
        { label: "Über uns", href: "/about", description: "Unsere Geschichte, Vision und unser Glaube" },
        { label: "Neu hier?", href: "/new-here", description: "Was dich bei deinem ersten Besuch erwartet" },
        { label: "Besuch uns", href: "/visit", description: "Gottesdienstzeiten, Adresse & Anfahrt" },
        { label: "Dienstbereiche", href: "/ministries", description: "Finde deinen Platz zum Wachsen und Dienen" },
      ],
    },
    { label: "Termine", href: "/events" },
    {
      label: "Medien",
      children: [
        { label: "Online dabei sein", href: "/watch", description: "Feiere unsere Gottesdienste live mit, wo immer du bist" },
        { label: "Rhapsody of Realities", href: "/rhapsody", description: "Die heutige Andacht" },
        { label: "Zeugnisse", href: "/testimonies", description: "Geschichten von Gottes Güte" },
        { label: "Galerie", href: "/gallery", description: "Momente aus unserer Gemeindefamilie" },
      ],
    },
    {
      label: "Gebet",
      children: [
        { label: "Gebetsanliegen", href: "/prayer", description: "Unser Gebetsteam steht dir bei" },
        { label: "Gebetswand", href: "/prayer-wall", description: "Betet füreinander" },
      ],
    },
    { label: "Kontakt", href: "/contact" },
  ],
  footer: {
    statementLead: "Eine Gemeinde für die Stadt",
    statementAccent: "und die Nationen.",
    planYourVisit: "Besuch planen",
    tagline: "Ein Ort der Liebe, des Glaubens und der Gegenwart Gottes.",
    joinUs: "Komm vorbei",
    groups: [
      {
        title: "Gemeinde",
        links: [
          { label: "Über uns", href: "/about" },
          { label: "Neu hier?", href: "/new-here" },
          { label: "Besuch uns", href: "/visit" },
          { label: "Dienstbereiche", href: "/ministries" },
          { label: "Termine", href: "/events" },
        ],
      },
      {
        title: "Wachsen",
        links: [
          { label: "Online dabei sein", href: "/watch" },
          { label: "Rhapsody of Realities", href: "/rhapsody" },
          { label: "Zeugnisse", href: "/testimonies" },
          { label: "Galerie", href: "/gallery" },
          { label: "Gebetsanliegen", href: "/prayer" },
          { label: "Gebetswand", href: "/prayer-wall" },
          { label: "Spenden", href: "/give" },
        ],
      },
    ],
    rights: "Alle Rechte vorbehalten.",
    privacy: "Datenschutz",
    impressum: "Impressum",
    adminLogin: "Admin-Login",
  },
  embed: {
    mapTitle: "Karte",
    mapText: "Die Karte wird von Google bereitgestellt. Beim Laden werden Daten wie deine IP-Adresse an Google übertragen.",
    videoTitle: "Livestream",
    videoText: "Der Livestream wird von Facebook bereitgestellt. Beim Abspielen werden Daten wie deine IP-Adresse an Facebook übertragen.",
    load: "Laden",
    loadMap: "Karte anzeigen",
    loadVideo: "Hier abspielen",
    remember: "Immer erlauben",
    privacyLink: "Datenschutzerklärung",
    directions: "Tippen für die Route",
    directionsLabel: "Route zu Christ Embassy Nürnberg (öffnet Google Maps)",
    mapFrameTitle: "Karte: Standort von Christ Embassy Nürnberg",
  },
  calendar: {
    add: "In den Kalender",
    google: "Google Kalender",
    ics: "Apple / Outlook (.ics)",
    allTimes: "alle Zeiten",
  },
};

export function common(lang: Locale): Common {
  return lang === "de" ? de : en;
}
