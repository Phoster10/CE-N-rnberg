"use client";

import { usePathname } from "next/navigation";

/** Renders its children everywhere except inside the admin dashboard, which has its own full-screen shell. */
export default function PublicOnly({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin/dashboard")) return null;
  return <>{children}</>;
}
