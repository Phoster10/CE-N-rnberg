import AdminSingleRowForm from "@/components/admin/admin-single-row-form";
import type { FieldConfig } from "@/components/admin/admin-ui";

const fields: FieldConfig[] = [
  { section: "Who we are", key: "who_we_are_text", label: "Introduction", type: "textarea", rows: 6 },
  { section: "Who we are", key: "portrait_image_url", label: "Pastor / portrait photo", type: "image", helpText: "Shown next to the introduction." },
  { section: "Vision, mission & values", key: "vision_text", label: "Our vision", type: "textarea", rows: 3 },
  { section: "Vision, mission & values", key: "mission_text", label: "Our mission", type: "textarea", rows: 3 },
  { section: "Vision, mission & values", key: "values_text", label: "Our core values", type: "textarea", rows: 3 },
  { section: "What we believe", key: "believe_text", label: "Statement of belief", type: "textarea", rows: 6 },
  { section: "What we believe", key: "congregation_image_url", label: "Congregation photo", type: "image", helpText: "Shown next to the statement." },
];

export default function AboutAdminPage() {
  return (
    <AdminSingleRowForm
      table="about_content"
      title="About Us"
      description="Text and photos for the About Us page."
      previewHref="/about"
      fields={fields}
      defaults={{
        who_we_are_text: "",
        vision_text: "",
        mission_text: "",
        values_text: "",
        believe_text: "",
        portrait_image_url: null,
        congregation_image_url: null,
      }}
    />
  );
}
