import AdminCrudPanel, { type FieldConfig } from "@/components/admin/admin-crud-panel";
import { PageHeader } from "@/components/admin/admin-ui";

const albumFields: FieldConfig[] = [
  { key: "title", label: "Album name", type: "text", required: true },
  {
    key: "category",
    label: "Category",
    type: "select",
    required: true,
    options: [
      { label: "Services", value: "services" },
      { label: "Events", value: "events" },
      { label: "Outreach", value: "outreach" },
      { label: "Baptisms", value: "baptisms" },
      { label: "Conferences", value: "conferences" },
      { label: "Kids", value: "kids" },
      { label: "General", value: "general" },
    ],
  },
];

const itemFields: FieldConfig[] = [
  { key: "url", label: "Photos or videos", type: "image", required: true, allowVideo: true, multiple: true },
  { key: "caption", label: "Caption", type: "text", placeholder: "Optional" },
  {
    key: "album_id",
    label: "Album",
    type: "relation",
    relation: { table: "gallery_albums", labelKey: "title" },
    helpText: "Optional. Groups it with other photos.",
  },
];

export default function GalleryAdminPage() {
  return (
    <div>
      <PageHeader title="Gallery" description="Photos and videos for the Gallery page. Create albums to group them." />
      <div className="space-y-10">
        <AdminCrudPanel
          embedded
          table="gallery_items"
          title="Photos & videos"
          itemLabel="photo"
          fields={itemFields}
          titleKey="caption"
          subtitleKeys={["album_id"]}
          imageKey="url"
          mediaTypeKey="media_type"
          layout="grid"
        />
        <AdminCrudPanel
          embedded
          table="gallery_albums"
          title="Albums"
          itemLabel="album"
          fields={albumFields}
          titleKey="title"
          subtitleKeys={["category"]}
        />
      </div>
    </div>
  );
}
