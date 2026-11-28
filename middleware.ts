import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isAllowlistedAdmin } from "@/lib/auth/admin";
import { LANG_COOKIE } from "@/lib/i18n/config";

/**
 * Runs on every page request:
 *  - /admin/dashboard/*: refreshes the Supabase session and requires a logged-in
 *    user whose email is in the server-side admin allowlist. This is a first
 *    line of defense — the real enforcement is Row-Level Security.
 *  - Public pages: English lives at /…, German at /de/…. Unprefixed URLs are
 *    served from the English pages, unless the visitor chose German or their
 *    browser prefers it, in which case they're sent to /de/….
 */
export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  if (path.startsWith("/admin")) {
    return path.startsWith("/admin/dashboard") ? guardDashboard(request) : NextResponse.next();
  }

  if (path === "/de" || path.startsWith("/de/")) return NextResponse.next();

  // /en/… is only an internal address; send people to the plain URL.
  if (path === "/en" || path.startsWith("/en/")) {
    const url = request.nextUrl.clone();
    url.pathname = path.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  const chosen = request.cookies.get(LANG_COOKIE)?.value;
  const wantsGerman = chosen ? chosen === "de" : prefersGerman(request.headers.get("accept-language"));
  // Only redirect page loads; form posts and prefetches keep the page they came from.
  if (wantsGerman && request.method === "GET" && !request.headers.has("next-action")) {
    const url = request.nextUrl.clone();
    url.pathname = path === "/" ? "/de" : `/de${path}`;
    return NextResponse.redirect(url, 307);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/en${path === "/" ? "" : path}`;
  return NextResponse.rewrite(url);
}

/** True when the browser's first listed language is German. */
function prefersGerman(header: string | null) {
  if (!header) return false;
  const first = header.split(",")[0]?.trim().toLowerCase() ?? "";
  return first === "de" || first.startsWith("de-");
}

async function guardDashboard(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAllowlistedAdmin(user.email)) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return response;
}

export const config = {
  // Every page, but not Next.js internals, API routes or files such as /icon.png.
  matcher: ["/((?!_next/|api/|.*\\.[^/]+$).*)"],
};
