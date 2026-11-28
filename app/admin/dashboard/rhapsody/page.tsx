import AdminCrudPanel, { type FieldConfig } from "@/components/admin/admin-crud-panel";

const fields: FieldConfig[] = [
  { key: "entry_date", label: "Date", type: "date", required: true, width: "half" },
  { key: "scripture_reference", label: "Scripture reference", type: "text", width: "half", placeholder: "e.g. John 3:16" },
  { key: "title", label: "Title", type: "text", required: true },
  { key: "body", label: "Devotional text", type: "textarea", required: true, rows: 10 },
  { key: "cover_image_url", label: "Cover image", type: "image" },
];

export default function RhapsodyAdminPage() {
  return (
    <AdminCrudPanel
      table="rhapsody_entries"
      title="Rhapsody of Realities"
      description="Daily devotional entries. Each date can only have one entry."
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
