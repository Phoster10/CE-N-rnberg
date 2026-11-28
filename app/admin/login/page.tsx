import { ArrowLeft, Lock } from "lucide-react";
import LoginForm from "./login-form";
import Logo from "@/components/logo";

export const metadata = { title: "Admin Login", robots: { index: false, follow: false } };

export default function AdminLoginPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f5f6fa] px-4 py-16">
      <div className="dot-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative w-full max-w-md">
        <div className="admin-card overflow-hidden">
          <div className="relative bg-navy-gradient px-8 pb-8 pt-10 text-center text-white">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gold-400/25 blur-3xl" />
            <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
              <Logo className="h-10 w-10" />
            </span>
            <h1 className="relative mt-4 font-display text-2xl font-semibold">Welcome back</h1>
            <p className="relative mt-1 text-sm text-white/65">Sign in to manage the Christ Embassy Nürnberg website.</p>
          </div>
          <div className="px-8 pb-8">
            <LoginForm />
          </div>
        </div>
        <a href="/" className="mt-6 flex items-center justify-center gap-1.5 text-sm font-medium text-navy-500 hover:text-navy-900">
          <ArrowLeft className="h-4 w-4" /> Back to the website
        </a>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-navy-400">
          <Lock className="h-3.5 w-3.5" /> Only approved church administrators can sign in.
        </p>
      </div>
    </div>
  );
}
