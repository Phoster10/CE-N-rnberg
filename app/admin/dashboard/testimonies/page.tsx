import AdminCrudPanel, { type FieldConfig } from "@/components/admin/admin-crud-panel";

const fields: FieldConfig[] = [
  { key: "author_name", label: "Name", type: "text", required: true },
  { key: "content", label: "Testimony", type: "textarea", required: true, rows: 8 },
  { key: "is_published", label: "Show on the website", type: "boolean" },
];

export default function TestimoniesAdminPage() {
  return (
    <AdminCrudPanel
      table="testimonies"
      title="Testimonies"
      description="Review testimonies before they go live. Use the switch to publish or hide one."
      itemLabel="testimony"
      fields={fields}
      titleKey="author_name"
      subtitleKeys={["content"]}
      toggleKey="is_published"
    />
  );
}
