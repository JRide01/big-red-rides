import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

/**
 * Handles the link in the sign-in email (if a student taps the link
 * instead of typing the code). Supabase sends them here with ?code=...
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createServerSupabase();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", data.user.id)
        .single();
      return NextResponse.redirect(`${origin}${profile?.full_name ? "/" : "/onboarding"}`);
    }
  }

  // Link expired, was already used, or was opened in a different browser.
  return NextResponse.redirect(`${origin}/login?error=link`);
}
