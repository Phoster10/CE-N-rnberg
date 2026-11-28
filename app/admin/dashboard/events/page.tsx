import AdminCrudPanel, { type FieldConfig } from "@/components/admin/admin-crud-panel";

const fields: FieldConfig[] = [
  { key: "title", label: "Event title", type: "text", required: true, placeholder: "e.g. Healing Streams Live" },
  { key: "start_at", label: "Starts", type: "datetime", required: true, width: "half" },
  { key: "end_at", label: "Ends", type: "datetime", width: "half", helpText: "Optional." },
  { key: "location", label: "Location", type: "text", placeholder: "e.g. Lehrerstraße 6, Nürnberg" },
  { key: "description", label: "Description", type: "textarea" },
  { key: "poster_url", label: "Poster image", type: "image" },
  { key: "registration_url", label: "Registration link", type: "url", helpText: "Optional. Adds a Register button to the event." },
  { key: "is_published", label: "Show on the website", type: "boolean", helpText: "Turn off to keep it as a draft." },
];

export default function EventsAdminPage() {
  return (
    <AdminCrudPanel
      table="events"
      title="Events"
      description="Special events shown on the Events page and homepage. Recurring services are managed under Service Times."
      itemLabel="event"
      fields={fields}
      orderBy="start_at"
      orderAscending={false}
      titleKey="title"
      subtitleKeys={["start_at", "location"]}
      imageKey="poster_url"
      toggleKey="is_published"
    />
  );
}
