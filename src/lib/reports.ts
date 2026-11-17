import { createClient, isSupabaseConfigured } from "./supabase/client";
import type { Person, Ride } from "./types";

export type ReportContext = "ride" | "chat" | "comment" | "user";
export type ReportReason = "unsafe" | "harassment" | "spam" | "not_student" | "no_show" | "other";

export const REASONS: { value: ReportReason; label: string }[] = [
  { value: "unsafe", label: "Unsafe driving or behavior" },
  { value: "harassment", label: "Harassment or inappropriate messages" },
  { value: "no_show", label: "No-show or last-minute bail" },
  { value: "spam", label: "Spam, scam or fake ride" },
  { value: "not_student", label: "Doesn't seem to be a Denison student" },
  { value: "other", label: "Something else" },
];

export const reasonLabel = (r: string) => REASONS.find((x) => x.value === r)?.label ?? r;

export interface Report {
  id: string;
  reporter_id: string;
  ride_id: string | null;
  reported_user_id: string | null;
  context: ReportContext;
  reason: ReportReason;
  details: string | null;
  status: "open" | "resolved";
  created_at: string;
  resolved_at: string | null;
  reporter: Person | null;
  reported: Person | null;
  ride: Pick<Ride, "id" | "destination" | "depart_at" | "status" | "kind"> | null;
}

export async function submitReport(input: {
  rideId: string | null;
  reportedUserId: string | null;
  context: ReportContext;
  reason: ReportReason;
  details: string;
}) {
  if (!isSupabaseConfigured) throw new Error("Demo mode: reports need Supabase connected.");
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Sign in to send a report.");

  const { data, error } = await supabase
    .from("reports")
    .insert({
      reporter_id: auth.user.id,
      ride_id: input.rideId,
      reported_user_id: input.reportedUserId,
      context: input.context,
      reason: input.reason,
      details: input.details.trim() || null,
    })
    .select("id")
    .single();
  if (error) throw error;

  // Tell the people who review reports (fire-and-forget).
  const { data: session } = await supabase.auth.getSession();
  const token = session.session?.access_token;
  if (token) {
    fetch("/api/notify", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ event: "reported", id: data.id }),
      keepalive: true,
    }).catch(() => {});
  }
}

export async function amIAdmin(): Promise<boolean> {
  if (!isSupabaseConfigured) return false;
  const { data, error } = await createClient().rpc("is_admin");
  return !error && data === true;
}

/** Admins only (the database returns nothing for anyone else). */
export async function loadReports(): Promise<Report[]> {
  const { data, error } = await createClient()
    .from("reports")
    .select(
      `*, reporter:profiles!reports_reporter_id_fkey(full_name, class_year, email),
       reported:profiles!reports_reported_user_id_fkey(full_name, class_year, email),
       ride:rides(id, destination, depart_at, status, kind)`,
    )
    .order("status", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return data as unknown as Report[];
}

export async function resolveReport(id: string, resolved: boolean) {
  const { error } = await createClient()
    .from("reports")
    .update({ status: resolved ? "resolved" : "open", resolved_at: resolved ? new Date().toISOString() : null })
    .eq("id", id);
  if (error) throw error;
}

export async function adminCancelRide(rideId: string) {
  const { error } = await createClient().from("rides").update({ status: "cancelled" }).eq("id", rideId);
  if (error) throw error;
}
