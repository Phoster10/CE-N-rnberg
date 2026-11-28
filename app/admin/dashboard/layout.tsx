import { createClient } from "@/lib/supabase/server";
import AdminShell from "@/components/admin/admin-shell";
import Logo from "@/components/logo";

// The dashboard is always rendered per request, never cached.
export const dynamic = "force-dynamic";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const [{ data: userData }, prayers, messages, testimonies, wall] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("prayer_requests").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("testimonies").select("id", { count: "exact", head: true }).eq("is_published", false),
    // Requests whose author asked for the prayer wall and that haven't been posted yet.
    supabase.from("prayer_requests").select("id", { count: "exact", head: true }).eq("wall_consent", true).is("wall_post_id", null),
  ]);

  return (
    <AdminShell
      userEmail={userData.user?.email ?? null}
      badges={{ prayers: prayers.count ?? 0, messages: messages.count ?? 0, testimonies: testimonies.count ?? 0, wall: wall.count ?? 0 }}
      logo={<Logo className="h-7 w-7" />}
    >
      {children}
    </AdminShell>
  );
}
