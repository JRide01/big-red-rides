import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

/**
 * Called once a day by a Vercel Cron Job (see vercel.json).
 *
 * Supabase's free plan pauses a project after about a week with no
 * activity. One tiny read a day counts as activity and keeps the app
 * awake. It reads nothing private: signed-out visitors can't see any rows.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false },
  });
  const { error } = await supabase.from("rides").select("id", { head: true, count: "exact" }).limit(1);
  return NextResponse.json({ ok: !error, at: new Date().toISOString() }, { status: error ? 503 : 200 });
}
