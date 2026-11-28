import AdminCrudPanel, { type FieldConfig } from "@/components/admin/admin-crud-panel";

const fields: FieldConfig[] = [
  { key: "label", label: "Service name", type: "text", required: true, placeholder: "e.g. Sunday Service" },
  {
    key: "day_of_week",
    label: "Day",
    type: "select",
    required: true,
    width: "half",
    options: [
      { label: "Sunday", value: "0" },
      { label: "Monday", value: "1" },
      { label: "Tuesday", value: "2" },
      { label: "Wednesday", value: "3" },
      { label: "Thursday", value: "4" },
      { label: "Friday", value: "5" },
      { label: "Saturday", value: "6" },
    ],
  },
  { key: "time", label: "Start time", type: "time", required: true, width: "half" },
  {
    key: "is_next_feature",
    label: "Feature in the homepage countdown",
    type: "boolean",
    helpText: "The homepage counts down to the next featured service.",
  },
];

export default function ServiceTimesAdminPage() {
  return (
    <AdminCrudPanel
      table="service_times"
      title="Service Times"
      description="Weekly recurring services, shown across the website and in the homepage countdown."
      itemLabel="service"
      fields={fields}
      orderBy="day_of_week"
      orderAscending
      titleKey="label"
      subtitleKeys={["day_of_week", "time"]}
      toggleKey="is_next_feature"
      toggleLabel="Featured"
    />
  );
}
