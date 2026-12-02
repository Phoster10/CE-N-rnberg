import AdminCrudPanel, { type FieldConfig } from "@/components/admin/admin-crud-panel";

const fields: FieldConfig[] = [
  { key: "entry_date", label: "Date", type: "date", required: true, width: "half" },
  { key: "scripture_reference", label: "Opening scripture", type: "text", width: "half", placeholder: "e.g. John 3:16" },
  { key: "title", label: "Title", type: "text", required: true },
  { key: "body", label: "Devotional text", type: "textarea", required: true, rows: 10 },
  { key: "prayer_label", label: "Prayer heading", type: "text", width: "half", placeholder: "Prayer or Confession" },
  { key: "further_study", label: "Further study", type: "text", width: "half" },
  { key: "prayer", label: "Prayer / confession", type: "textarea", rows: 4 },
  { key: "cover_image_url", label: "Cover image", type: "image" },
  { section: "German version (optional)", key: "title_de", label: "Title", type: "text", helpText: "Shown on the German site. Leave empty to show the English text there." },
  { section: "German version (optional)", key: "scripture_reference_de", label: "Opening scripture", type: "text", width: "half" },
  { section: "German version (optional)", key: "further_study_de", label: "Further study", type: "text", width: "half" },
  { section: "German version (optional)", key: "body_de", label: "Devotional text", type: "textarea", rows: 10 },
  { section: "German version (optional)", key: "prayer_label_de", label: "Prayer heading", type: "text", width: "half", placeholder: "Gebet" },
  { section: "German version (optional)", key: "prayer_de", label: "Prayer / confession", type: "textarea", rows: 4 },
];

export default function RhapsodyAdminPage() {
  return (
    <AdminCrudPanel
      table="rhapsody_entries"
      title="Rhapsody of Realities"
      description="Imported automatically every morning from read.rhapsodyofrealities.org (English and German). You can still add or correct entries here; your changes are never overwritten. Each date can only have one entry."
      itemLabel="entry"
      fields={fields}
      orderBy="entry_date"
      orderAscending={false}
      titleKey="title"
      subtitleKeys={["entry_date", "scripture_reference"]}
      imageKey="cover_image_url"
    />
  );
}
