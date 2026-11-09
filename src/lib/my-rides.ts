import { createClient, isSupabaseConfigured } from "./supabase/client";
import type { MemberStatus, Ride } from "./types";

export interface HostedRide {
  ride: Ride;
  pending: number;
  going: number;
}

export interface JoinedRide {
  ride: Ride;
  status: MemberStatus;
  seats: number;
}

export interface MyRides {
  hosting: HostedRide[];
  requested: JoinedRide[];
  going: JoinedRide[];
  past: { ride: Ride; role: "host" | MemberStatus }[];
}

const isOver = (r: Ride) => r.status === "cancelled" || r.status === "completed" || new Date(r.depart_at) < new Date();
const bySoonest = (a: { ride: Ride }, b: { ride: Ride }) => a.ride.depart_at.localeCompare(b.ride.depart_at);
const byRecent = (a: { ride: Ride }, b: { ride: Ride }) => b.ride.depart_at.localeCompare(a.ride.depart_at);

/** Everything the signed-in student is part of, grouped for the My Rides page. */
export async function loadMyRides(): Promise<MyRides> {
  const empty: MyRides = { hosting: [], requested: [], going: [], past: [] };
  if (!isSupabaseConfigured) return empty;
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  const me = auth.user?.id;
  if (!me) return empty;

  const rideSelect = "*, host:profiles(full_name, class_year)";
  const [hostedRes, joinedRes] = await Promise.all([
    supabase.from("rides").select(rideSelect).eq("host_id", me),
    supabase.from("ride_members").select(`status, seats, ride:rides(${rideSelect})`).eq("user_id", me),
  ]);
  if (hostedRes.error) throw hostedRes.error;
  if (joinedRes.error) throw joinedRes.error;

  const hosted = (hostedRes.data ?? []) as Ride[];

  // Request counts for rides I host (the host can see every request on their rides).
  const counts: Record<string, { pending: number; going: number }> = {};
  if (hosted.length) {
    const { data: members } = await supabase
      .from("ride_members")
      .select("ride_id, status")
      .in(
        "ride_id",
        hosted.map((r) => r.id),
      );
    for (const m of members ?? []) {
      const c = (counts[m.ride_id] ??= { pending: 0, going: 0 });
      if (m.status === "pending") c.pending++;
      if (m.status === "accepted") c.going++;
    }
  }

  const result: MyRides = { hosting: [], requested: [], going: [], past: [] };
  for (const ride of hosted) {
    if (isOver(ride)) result.past.push({ ride, role: "host" });
    else result.hosting.push({ ride, ...(counts[ride.id] ?? { pending: 0, going: 0 }) });
  }
  for (const row of (joinedRes.data ?? []) as unknown as { status: MemberStatus; seats: number; ride: Ride | null }[]) {
    if (!row.ride) continue;
    const item = { ride: row.ride, status: row.status, seats: row.seats };
    if (isOver(row.ride) || row.status === "declined" || row.status === "left") {
      result.past.push({ ride: row.ride, role: row.status });
    } else if (row.status === "accepted") result.going.push(item);
    else result.requested.push(item);
  }

  result.hosting.sort(bySoonest);
  result.requested.sort(bySoonest);
  result.going.sort(bySoonest);
  result.past.sort(byRecent);
  return result;
}
