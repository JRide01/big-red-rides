import { createClient, isSupabaseConfigured } from "./supabase/client";
import { MOCK_RIDES } from "./mock-rides";
import type { MemberStatus, Ride, RideComment, RideMember } from "./types";

const PERSON = "full_name, class_year, email";

export interface RideDetail {
  ride: Ride & { host: (Ride["host"] & { email?: string | null }) | null };
  /** The signed-in user's id (null in demo mode). */
  me: string | null;
  /** Host: every request. Everyone else: only their own (security rules). */
  members: RideMember[];
  comments: RideComment[];
}

export async function loadRide(id: string): Promise<RideDetail | null> {
  if (!isSupabaseConfigured) {
    const ride = MOCK_RIDES.find((r) => r.id === id);
    return ride ? { ride, me: null, members: [], comments: [] } : null;
  }

  const supabase = createClient();
  const [{ data: auth }, rideRes, membersRes, commentsRes] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("rides").select(`*, host:profiles(${PERSON})`).eq("id", id).maybeSingle(),
    supabase
      .from("ride_members")
      .select(`*, user:profiles(${PERSON})`)
      .eq("ride_id", id)
      .order("created_at", { ascending: true }),
    supabase
      .from("ride_comments")
      .select(`*, author:profiles(${PERSON})`)
      .eq("ride_id", id)
      .order("created_at", { ascending: true }),
  ]);

  if (rideRes.error) throw rideRes.error;
  if (!rideRes.data) return null;
  if (membersRes.error) throw membersRes.error;
  if (commentsRes.error) throw commentsRes.error;

  return {
    ride: rideRes.data,
    me: auth.user?.id ?? null,
    members: membersRes.data as RideMember[],
    comments: commentsRes.data as RideComment[],
  };
}

function demoGuard() {
  if (!isSupabaseConfigured) throw new Error("Demo mode: connect Supabase to join rides and comment.");
}

export async function requestToJoin(rideId: string, userId: string, seats: number, note: string) {
  demoGuard();
  const { error } = await createClient()
    .from("ride_members")
    .insert({ ride_id: rideId, user_id: userId, seats, note: note.trim() || null });
  if (error) {
    if (error.code === "23505") throw new Error("You've already sent a request for this ride.");
    if (error.code === "42501") throw new Error("This ride isn't taking requests anymore.");
    throw error;
  }
}

export async function setMemberStatus(memberId: string, status: MemberStatus) {
  demoGuard();
  const { error } = await createClient().from("ride_members").update({ status }).eq("id", memberId);
  if (error) throw error;
}

export async function cancelRide(rideId: string) {
  demoGuard();
  const { error } = await createClient().from("rides").update({ status: "cancelled" }).eq("id", rideId);
  if (error) throw error;
}

export async function addComment(rideId: string, authorId: string, body: string) {
  demoGuard();
  const { error } = await createClient()
    .from("ride_comments")
    .insert({ ride_id: rideId, author_id: authorId, body: body.trim() });
  if (error) throw error;
}

export async function deleteComment(commentId: string) {
  demoGuard();
  const { error } = await createClient().from("ride_comments").delete().eq("id", commentId);
  if (error) throw error;
}
