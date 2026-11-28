import AdminCrudPanel, { type FieldConfig } from "@/components/admin/admin-crud-panel";

const fields: FieldConfig[] = [
  {
    key: "display_name",
    label: "Shown as",
    type: "text",
    placeholder: "Anonymous",
    helpText: "Leave empty to show “Anonymous”. Only use a first name if the person agreed.",
  },
  {
    key: "body",
    label: "Request text",
    type: "textarea",
    required: true,
    rows: 6,
    helpText: "Anyone can read this. Leave out surnames, places, medical details and anything else that identifies someone.",
  },
  { key: "is_answered", label: "Prayer answered", type: "boolean", helpText: "Shows an “answered” badge and adds it to the Answered filter." },
  { key: "is_visible", label: "Show on the website", type: "boolean" },
];

export default function PrayerWallAdminPage() {
  return (
    <AdminCrudPanel
      table="prayer_wall"
      title="Prayer Wall"
      description="Requests shown on the public prayer wall. Most are posted from Prayer Requests when someone asks for it. Remove one straight away if the person asks."
      itemLabel="post"
      fields={fields}
      titleKey="body"
      subtitleKeys={["display_name", "is_answered"]}
      toggleKey="is_visible"
      toggleLabel="Visible"
    />
  );
}
