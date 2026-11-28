import AdminCrudPanel, { type FieldConfig } from "@/components/admin/admin-crud-panel";

const fields: FieldConfig[] = [
  { key: "name", label: "Ministry name", type: "text", required: true },
  { key: "description", label: "Description", type: "textarea" },
  { key: "image_url", label: "Photo", type: "image" },
  { key: "sort_order", label: "Position", type: "number", placeholder: "0", helpText: "Lower numbers appear first on the Ministries page." },
];

export default function MinistriesAdminPage() {
  return (
    <AdminCrudPanel
      table="ministries"
      title="Ministries"
      description="The ministries and departments listed on the Ministries page."
      itemLabel="ministry"
      fields={fields}
      orderBy="sort_order"
      orderAscending
      titleKey="name"
      subtitleKeys={["description"]}
      imageKey="image_url"
    />
  );
}
