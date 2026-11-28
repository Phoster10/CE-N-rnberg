import { getContactMessages } from "@/lib/data";
import { PageHeader } from "@/components/admin/admin-ui";
import InboxList from "@/components/admin/inbox-list";

export default async function ContactMessagesAdminPage() {
  const messages = await getContactMessages();

  return (
    <div>
      <PageHeader
        title="Contact Messages"
        description="Messages sent through the Contact page. Opening a new message marks it as read."
      />
      <InboxList
        table="contact_messages"
        itemLabel="message"
        replySubject="Re: your message to Christ Embassy Nürnberg"
        statuses={[
          { value: "new", label: "New", tone: "warning" },
          { value: "read", label: "Read", tone: "info" },
          { value: "archived", label: "Archived", tone: "neutral" },
        ]}
        items={messages.map((m) => ({
          id: m.id,
          created_at: m.created_at,
          status: m.status,
          name: m.name,
          email: m.email,
          body: m.message,
        }))}
      />
    </div>
  );
}
