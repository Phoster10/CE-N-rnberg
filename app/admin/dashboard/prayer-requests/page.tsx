import { getPrayerRequests } from "@/lib/data";
import { PageHeader } from "@/components/admin/admin-ui";
import InboxList from "@/components/admin/inbox-list";

export default async function PrayerRequestsAdminPage() {
  const requests = await getPrayerRequests();

  return (
    <div>
      <PageHeader
        title="Prayer Requests"
        description="Requests sent through the Prayer page. Open one to read it in full, mark it as prayed for, or reply by email."
      />
      <InboxList
        table="prayer_requests"
        itemLabel="prayer request"
        replySubject="Your prayer request — Christ Embassy Nürnberg"
        statuses={[
          { value: "new", label: "New", tone: "warning" },
          { value: "in_progress", label: "Praying", tone: "info" },
          { value: "prayed", label: "Prayed", tone: "success" },
        ]}
        items={requests.map((r) => ({
          id: r.id,
          created_at: r.created_at,
          status: r.status,
          name: r.name,
          email: r.email,
          body: r.request,
          visibility: r.visibility,
        }))}
      />
    </div>
  );
}
