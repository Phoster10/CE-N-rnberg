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
    label: "Facebook Live video link",
    type: "text",
    placeholder: "https://www.facebook.com/yourpage/videos/123456789",
    helpText:
      "Paste the link of the live video itself (open the live post, click the video's time stamp or ⋯ → Copy link). The Embed code or its src link also work. The live video must be Public, and a link to the Page or its /live tab won't play.",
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
