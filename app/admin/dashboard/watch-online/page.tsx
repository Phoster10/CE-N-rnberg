import AdminSingleRowForm from "@/components/admin/admin-single-row-form";
import type { FieldConfig } from "@/components/admin/admin-ui";

const fields: FieldConfig[] = [
  {
    section: "Live status",
    key: "is_live",
    label: "We're live right now",
    type: "boolean",
    helpText: "Shows the live player and a LIVE badge on the website. Remember to switch it off after the service.",
  },
  {
    section: "Stream links",
    key: "youtube_embed_url",
    label: "Facebook Live embed URL",
    type: "url",
    placeholder: "https://www.facebook.com/plugins/video.php?href=…",
    helpText:
      "On the live Facebook post, click ⋯ → Embed, and copy only the URL inside src=\"…\" of the embed code.",
  },
  {
    section: "Stream links",
    key: "zoom_link",
    label: "Zoom link",
    type: "url",
    helpText: "Opens Zoom in a new tab or the Zoom app. Zoom can't be played inside the page like Facebook can.",
  },
];

export default function WatchOnlineAdminPage() {
  return (
    <AdminSingleRowForm
      table="watch_online_settings"
      title="Watch Online"
      description="Go live and manage the stream links on the Watch page."
      previewHref="/watch"
      fields={fields}
      defaults={{ is_live: false, youtube_embed_url: null, zoom_link: null }}
    />
  );
}
