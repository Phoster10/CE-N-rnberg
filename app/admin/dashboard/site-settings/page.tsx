import AdminSingleRowForm from "@/components/admin/admin-single-row-form";
import type { FieldConfig } from "@/components/admin/admin-ui";

const fields: FieldConfig[] = [
  { section: "Contact details", key: "phone", label: "Phone number", type: "text", width: "half" },
  { section: "Contact details", key: "email", label: "Email address", type: "email", width: "half" },
  { section: "Contact details", key: "address_line1", label: "Address line 1", type: "text", width: "half" },
  { section: "Contact details", key: "address_line2", label: "Address line 2", type: "text", width: "half" },
  {
    section: "Map",
    key: "map_embed_src",
    label: "Google Maps embed URL",
    type: "url",
    helpText: "The output=embed link used for the map on Visit Us and Contact.",
  },
  { section: "Map", key: "map_directions_url", label: "Google Maps directions URL", type: "url" },
  { section: "Footer & social media", key: "footer_tagline", label: "Footer tagline", type: "text" },
  { section: "Footer & social media", key: "social_youtube", label: "YouTube", type: "url" },
  { section: "Footer & social media", key: "social_instagram", label: "Instagram", type: "url" },
  { section: "Footer & social media", key: "social_facebook", label: "Facebook", type: "url" },
  { section: "Giving", key: "bank_account_name", label: "Account name", type: "text", width: "half" },
  { section: "Giving", key: "bank_name", label: "Bank name", type: "text", width: "half" },
  { section: "Giving", key: "bank_iban", label: "IBAN", type: "text", width: "half" },
  { section: "Giving", key: "bank_bic", label: "BIC", type: "text", width: "half" },
  {
    section: "Giving",
    key: "give_url",
    label: "Give Now link",
    type: "url",
    helpText: "Your payment provider's checkout link (Stripe, PayPal, etc.).",
  },
];

export default function SiteSettingsAdminPage() {
  return (
    <AdminSingleRowForm
      table="site_settings"
      title="Site Settings"
      description="Contact details, map, social links and bank details used across the whole website."
      fields={fields}
      defaults={{
        phone: "+49 162 1234567",
        email: "info@christembassy-nuernberg.de",
        address_line1: "Lehrerstraße 6",
        address_line2: "90453 Nürnberg, Germany",
        footer_tagline: "A place of love, faith and God's presence.",
        bank_account_name: "Christ Embassy Nürnberg",
        bank_iban: "",
        bank_bic: "",
        bank_name: "",
      }}
    />
  );
}
