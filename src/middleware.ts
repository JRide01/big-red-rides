import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { INTRO_COOKIE } from "@/lib/intro";

// /api routes check sign-in themselves (with the caller's token), so they
// answer 401 instead of being redirected to the login page.
// /about is the public "how it works" page; the others are files phones and
// link previews fetch without being signed in.
const PUBLIC_PATHS = ["/welcome", "/login", "/auth", "/api", "/about", "/try", "/safety", "/terms", "/privacy", "/opengraph-image", "/manifest.webmanifest"];

export async function middleware(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  // Demo mode: no Supabase keys yet, so let everything through.
  if (!url || !key || process.env.NEXT_PUBLIC_DEMO === "1") return NextResponse.next();

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // Refreshes the session cookie if needed. Don't put code between
  // createServerClient and getUser, or sessions can randomly drop.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isPublic = PUBLIC_PATHS.some((p) => path === p || path.startsWith(`${p}/`));

  // First visit: show the intro screens before the sign-in page.
  // (Skipped when coming back from an email link that failed.)
  const seenIntro = request.cookies.has(INTRO_COOKIE);
  if (!user && !seenIntro && path === "/login" && !request.nextUrl.searchParams.has("error")) {
    const to = request.nextUrl.clone();
    to.pathname = "/welcome";
    to.searchParams.delete("mode");
    return NextResponse.redirect(to);
  }

  if (!user && !isPublic) {
    const to = request.nextUrl.clone();
    to.pathname = seenIntro ? "/login" : "/welcome";
    // Come back here after signing in (e.g. a ride link shared in a group chat).
    to.search = path === "/" ? "" : `?next=${encodeURIComponent(path + request.nextUrl.search)}`;
    return NextResponse.redirect(to);
  }
  if (user && (path === "/login" || path === "/welcome")) {
    // Already signed in: go where they were heading, or home.
    const next = request.nextUrl.searchParams.get("next");
    const dest = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
    return NextResponse.redirect(new URL(dest, request.nextUrl.origin));
  }

  return response;
}

export const config = {
  // Skip static files and images.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
