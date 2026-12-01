import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

/**
 * Handles the links in our emails (confirm your account, reset password).
 *
 * Unlike /auth/callback, this works no matter which browser opens the link,
 * e.g. a student signs up in Safari but taps the email in the Gmail app.
 * The email template links here with ?token_hash=...&type=...&next=...
 */
const TYPES: EmailOtpType[] = ["signup", "email", "recovery", "invite", "magiclink", "email_change"];

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const rawNext = searchParams.get("next") ?? "";
  // Only allow same-site paths (no "//evil.com" or full URLs).
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "";

  if (tokenHash && type && TYPES.includes(type)) {
    const supabase = await createServerSupabase();
    const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error && data.user) {
      if (type === "recovery") return NextResponse.redirect(`${origin}/reset-password`);
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", data.user.id)
        .single();
      if (!profile?.full_name) return NextResponse.redirect(`${origin}/onboarding${next ? `?next=${encodeURIComponent(next)}` : ""}`);
      return NextResponse.redirect(`${origin}${next || "/"}`);
    }
  }

  // Link expired or was already used.
  return NextResponse.redirect(`${origin}/login?error=link`);
}
