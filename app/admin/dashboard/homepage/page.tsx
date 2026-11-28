import AdminSingleRowForm from "@/components/admin/admin-single-row-form";
import type { FieldConfig } from "@/components/admin/admin-ui";

const fields: FieldConfig[] = [
  { section: "Hero banner", key: "hero_heading", label: "Heading", type: "text" },
  { section: "Hero banner", key: "hero_subheading", label: "Subheading", type: "text" },
  {
    section: "Hero banner",
    key: "hero_image_url",
    label: "Background image",
    type: "image",
    helpText: "Shows behind the hero text. Leave empty to keep the navy gradient background.",
  },
  { section: "Welcome section", key: "welcome_message", label: "Welcome message", type: "textarea" },
  {
    section: "Welcome section",
    key: "welcome_image_url",
    label: "Photo",
    type: "image",
    helpText: "Shown next to the memory verse card.",
  },
  { section: "Memory verse", key: "memory_verse_text", label: "Verse", type: "textarea", rows: 3 },
  { section: "Memory verse", key: "memory_verse_reference", label: "Reference", type: "text", placeholder: "e.g. Philippians 4:13" },
  { section: "German version (optional)", key: "hero_heading_de", label: "Hero heading", type: "text", helpText: "Shown on the German site. Leave empty to show the English text there." },
  { section: "German version (optional)", key: "hero_subheading_de", label: "Hero subheading", type: "text" },
  { section: "German version (optional)", key: "welcome_message_de", label: "Welcome message", type: "textarea" },
  { section: "German version (optional)", key: "memory_verse_text_de", label: "Memory verse", type: "textarea", rows: 3 },
  { section: "German version (optional)", key: "memory_verse_reference_de", label: "Verse reference", type: "text", placeholder: "z. B. Philipper 4,13" },
];

export default function HomepageAdminPage() {
  return (
    <AdminSingleRowForm
      table="homepage_content"
      title="Homepage"
      description="The first thing visitors see. Changes go live as soon as you save."
      previewHref="/"
      fields={fields}
      defaults={{
        hero_heading: "Welcome to Christ Embassy Nürnberg",
        hero_subheading: "A Place of Love, Faith & God's Presence",
        welcome_message: "",
        memory_verse_text: "",
        memory_verse_reference: "",
        hero_image_url: null,
        welcome_image_url: null,
      }}
    />
  );
}
