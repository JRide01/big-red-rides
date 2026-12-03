import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { isEmailConfigured, renderEmail, sendEmail } from "@/lib/email";

export const runtime = "nodejs";

/**
 * Sends one notification email after a change the caller just made.
 *
 * Nothing in the request is trusted: the route acts as the signed-in user
 * (so the database's security rules apply), re-reads the row, checks the
 * caller is the right person for that event, and only sends if the change
 * happened in the last few minutes. That stops anyone using it to spam.
 *
 *   requested  rider just asked to join      → email the host
 *   decided    host accepted/declined rider  → email the rider
 *   left       rider withdrew / left         → email the host
 *   cancelled  host cancelled the ride       → email everyone who'd asked or joined
 *   updated    host changed time or place    → email everyone who'd asked or joined
 *   reported   student filed a safety report → email the admin inbox
 */
type Event = "requested" | "decided" | "left" | "cancelled" | "updated" | "reported";
const FRESH_MS = 3 * 60 * 1000;

const fresh = (iso: string) => Date.now() - new Date(iso).getTime() < FRESH_MS;

// The server runs in UTC; show ride times in Denison's time zone.
function formatWhen(iso: string, flexibleMins: number) {
  const d = new Date(iso);
  const tz = { timeZone: "America/New_York" } as const;
  const day = d.toLocaleDateString("en-US", { ...tz, weekday: "short", month: "short", day: "numeric" });
  const time = d.toLocaleTimeString("en-US", { ...tz, hour: "numeric", minute: "2-digit" });
  const flex = flexibleMins >= 60 ? ` ±${Math.round(flexibleMins / 60)}h` : flexibleMins > 0 ? ` ±${flexibleMins}m` : "";
  return `${day}, ${time}${flex}`;
}
const name = (p: { full_name: string | null } | null) => p?.full_name || "A Denison student";

export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ error: "Sign in first" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as { event?: Event; id?: string } | null;
  if (!body?.event || !body.id) return NextResponse.json({ error: "Bad request" }, { status: 400 });

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: auth } = await supabase.auth.getUser(token);
  const me = auth.user?.id;
  if (!me) return NextResponse.json({ error: "Sign in first" }, { status: 401 });

  if (!isEmailConfigured) return NextResponse.json({ sent: false, reason: "email not configured" });

  const origin = req.nextUrl.origin;
  const person = "full_name, email";

  try {
    if (body.event === "reported") {
      // The reporter can read back their own report; anyone else gets nothing.
      const { data: report } = await supabase
        .from("reports")
        .select("*, ride:rides(destination)")
        .eq("id", body.id)
        .maybeSingle();
      if (!report || report.reporter_id !== me || !fresh(report.created_at)) return ignored();
      const reason = String(report.reason).replace(/_/g, " ");
      const lines = [`A student filed a report (${reason}) about a ${report.context}.`];
      if (report.ride?.destination) lines.push(`Ride: ${report.ride.destination}`);
      if (report.details) lines.push(`What they wrote: “${report.details}”`);
      lines.push("Open the admin page to review it.");
      await send(process.env.GMAIL_USER!, `New safety report: ${reason}`, "New safety report", lines, "Review reports", origin, `${origin}/admin`);
      return NextResponse.json({ sent: true });
    }

    if (body.event === "updated") {
      const { data: ride } = await supabase.from("rides").select("*").eq("id", body.id).maybeSingle();
      if (!ride || ride.host_id !== me || ride.status === "cancelled" || !fresh(ride.updated_at)) return ignored();
      const { data: members } = await supabase
        .from("ride_members")
        .select(`status, user:profiles(${person})`)
        .eq("ride_id", ride.id)
        .in("status", ["pending", "accepted"]);
      const to = (members ?? [])
        .map((m) => (m.user as unknown as { email: string | null } | null)?.email)
        .filter((e): e is string => !!e);
      if (to.length === 0) return ignored();
      const lines = [
        `The host changed the details of the ride to ${ride.destination}.`,
        `Now leaving: ${formatWhen(ride.depart_at, ride.flexible_mins)}`,
        `Pickup: ${ride.origin}`,
        "If the new plan doesn't work for you, you can leave the ride from its page.",
      ];
      await send(to, `Changed: ride to ${ride.destination}`, "Ride details changed", lines, "View ride", origin, `${origin}/rides/${ride.id}`);
      return NextResponse.json({ sent: true, count: to.length });
    }

    if (body.event === "cancelled") {
      const { data: ride } = await supabase.from("rides").select("*").eq("id", body.id).maybeSingle();
      if (!ride || ride.host_id !== me || ride.status !== "cancelled" || !fresh(ride.updated_at)) return ignored();
      const { data: members } = await supabase
        .from("ride_members")
        .select(`status, user:profiles(${person})`)
        .eq("ride_id", ride.id)
        .in("status", ["pending", "accepted"]);
      const to = (members ?? [])
        .map((m) => (m.user as unknown as { email: string | null } | null)?.email)
        .filter((e): e is string => !!e);
      if (to.length === 0) return ignored();
      const when = formatWhen(ride.depart_at, ride.flexible_mins);
      const lines = [
        `The ride to ${ride.destination} (${when}) has been cancelled by the host.`,
        "Check the feed for another ride, or post a request so drivers can find you.",
      ];
      await send(to, `Cancelled: ride to ${ride.destination}`, "This ride was cancelled", lines, "Find another ride", origin);
      return NextResponse.json({ sent: true, count: to.length });
    }

    // Every other event is about one join request.
    const { data: m } = await supabase
      .from("ride_members")
      .select(`*, user:profiles(${person}), ride:rides(*, host:profiles(${person}))`)
      .eq("id", body.id)
      .maybeSingle();
    if (!m || !m.ride) return ignored();
    const ride = m.ride;
    const rider = m.user as { full_name: string | null; email: string | null } | null;
    const host = ride.host as { full_name: string | null; email: string | null } | null;
    const when = formatWhen(ride.depart_at, ride.flexible_mins);
    const link = `${origin}/rides/${ride.id}`;
    const isRequestPost = ride.kind === "request";

    if (body.event === "requested") {
      if (m.user_id !== me || m.status !== "pending" || !fresh(m.created_at) || !host?.email) return ignored();
      const what = isRequestPost ? "offered to drive you" : `wants ${m.seats} seat${m.seats > 1 ? "s" : ""}`;
      const lines = [`${name(rider)} ${what} on your ride to ${ride.destination} (${when}).`];
      if (m.note) lines.push(`Their message: “${m.note}”`);
      lines.push("Open the ride to accept or decline.");
      await send(host.email, `${name(rider)} ${isRequestPost ? "offered to drive you" : "wants to join your ride"}`, isRequestPost ? "New driver offer" : "New ride request", lines, "Review request", origin, link);
      return NextResponse.json({ sent: true });
    }

    if (body.event === "decided") {
      if (ride.host_id !== me || !["accepted", "declined"].includes(m.status) || !fresh(m.updated_at) || !rider?.email)
        return ignored();
      if (m.status === "accepted") {
        const lines = [
          `${name(host)} accepted you on the ride to ${ride.destination} (${when}).`,
          "Open the group chat to sort out the pickup spot and timing.",
        ];
        await send(rider.email, `You're in: ride to ${ride.destination}`, "You're in!", lines, "Open group chat", origin, `${link}/chat`);
      } else {
        const lines = [
          `${name(host)} couldn't fit you on the ride to ${ride.destination} (${when}).`,
          "There may be other rides going the same way. Check the feed.",
        ];
        await send(rider.email, `Update on your ride to ${ride.destination}`, "Not this time", lines, "Find another ride", origin);
      }
      return NextResponse.json({ sent: true });
    }

    if (body.event === "left") {
      if (m.user_id !== me || m.status !== "left" || !fresh(m.updated_at) || !host?.email) return ignored();
      const lines = [`${name(rider)} is no longer coming on your ride to ${ride.destination} (${when}).`];
      if (!isRequestPost) lines.push("Their seat is open again for someone else.");
      await send(host.email, `${name(rider)} left your ride`, "Someone left your ride", lines, "View ride", origin, link);
      return NextResponse.json({ sent: true });
    }

    return ignored();
  } catch (e) {
    console.error("notify failed", e);
    return NextResponse.json({ error: "Couldn't send email" }, { status: 500 });
  }
}

function ignored() {
  return NextResponse.json({ sent: false }, { status: 200 });
}

async function send(
  to: string | string[],
  subject: string,
  heading: string,
  lines: string[],
  buttonText: string,
  origin: string,
  url = origin,
) {
  const html = renderEmail({ heading, lines, buttonText, buttonUrl: url });
  const text = `${heading}\n\n${lines.join("\n\n")}\n\n${buttonText}: ${url}`;
  // One email per person, so riders don't see each other's addresses.
  const list = Array.isArray(to) ? to : [to];
  await Promise.all(list.map((addr) => sendEmail(addr, subject, html, text)));
}
