import AdminCrudPanel, { type FieldConfig } from "@/components/admin/admin-crud-panel";

const fields: FieldConfig[] = [
  { key: "title", label: "Title", type: "text", required: true },
  { key: "body", label: "Message", type: "textarea", required: true },
  { key: "is_active", label: "Show on the website", type: "boolean" },
];

export default function AnnouncementsAdminPage() {
  return (
    <AdminCrudPanel
      table="announcements"
      title="Announcements"
      description="Short notices for the congregation. Switch one off to hide it without deleting it."
      itemLabel="announcement"
      fields={fields}
      titleKey="title"
      subtitleKeys={["body"]}
      toggleKey="is_active"
      toggleLabel="Active"
    />
  );
}
