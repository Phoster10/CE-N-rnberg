import type { Metadata } from "next";
import "../globals.css";
import { fontClasses } from "@/lib/fonts";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Christ Embassy Nürnberg" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontClasses}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
