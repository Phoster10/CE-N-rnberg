import AdminSingleRowForm from "@/components/admin/admin-single-row-form";
import type { FieldConfig } from "@/components/admin/admin-ui";

const fields: FieldConfig[] = [
  { section: "Plan your visit card", key: "heading", label: "Heading", type: "text" },
  { section: "Plan your visit card", key: "image_url", label: "Photo", type: "image", helpText: "Shown in the Plan Your Visit card." },
  { section: "German version (optional)", key: "heading_de", label: "Heading", type: "text", helpText: "Shown on the German site. Leave empty to show the English text there." },
];

export default function NewHereAdminPage() {
  return (
    <AdminSingleRowForm
      table="new_here_content"
      title="New Here"
      description="Content for first-time visitors on the New Here page."
      previewHref="/new-here"
      fields={fields}
      defaults={{ heading: "What should I wear?", image_url: null }}
    />
  );
}
