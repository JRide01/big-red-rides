import { createClient, isSupabaseConfigured } from "./supabase/client";
import type { Person, Ride } from "./types";

export interface ChatMessage {
  id: string;
  ride_id: string;
  sender_id: string;
  body: string;
  created_at: string;
}

export interface ChatRoom {
  ride: Ride;
  me: string;
  /** Host or accepted rider. Everyone else is blocked by the database anyway. */
  allowed: boolean;
  messages: ChatMessage[];
  people: Record<string, Person>;
}

export interface ChatListItem {
  ride: Ride;
  role: "host" | "rider";
  last: ChatMessage | null;
}

const PERSON = "id, full_name, class_year";

async function loadPeople(ids: string[]): Promise<Record<string, Person>> {
  if (ids.length === 0) return {};
  const { data, error } = await createClient().from("profiles").select(PERSON).in("id", ids);
  if (error) throw error;
  return Object.fromEntries((data ?? []).map((p) => [p.id, p]));
}

export async function loadChat(rideId: string): Promise<ChatRoom | null> {
  if (!isSupabaseConfigured) throw new Error("Demo mode: group chat needs Supabase connected.");
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  const me = auth.user?.id;
  if (!me) return null;

  const { data: ride, error } = await supabase
    .from("rides")
    .select("*, host:profiles(full_name, class_year)")
    .eq("id", rideId)
    .maybeSingle();
  if (error) throw error;
  if (!ride) return null;

  let allowed = ride.host_id === me;
  if (!allowed) {
    const { data: mine } = await supabase
      .from("ride_members")
      .select("status")
      .eq("ride_id", rideId)
      .eq("user_id", me)
      .maybeSingle();
    allowed = mine?.status === "accepted";
  }
  if (!allowed) return { ride, me, allowed, messages: [], people: {} };

  const { data: messages, error: mErr } = await supabase
    .from("messages")
    .select("*")
    .eq("ride_id", rideId)
    .order("created_at", { ascending: true })
    .limit(500);
  if (mErr) throw mErr;

  const ids = [...new Set([ride.host_id, me, ...(messages ?? []).map((m) => m.sender_id)])];
  return { ride, me, allowed, messages: messages ?? [], people: await loadPeople(ids) };
}

export async function sendMessage(rideId: string, me: string, body: string): Promise<ChatMessage> {
  const { data, error } = await createClient()
    .from("messages")
    .insert({ ride_id: rideId, sender_id: me, body: body.trim() })
    .select("*")
    .single();
  if (error) {
    if (error.code === "42501") throw new Error("Only the host and accepted riders can post here.");
    throw error;
  }
  return data;
}

export async function fetchPerson(id: string) {
  return (await loadPeople([id]))[id];
}

/** Calls onMessage for every new message in this ride's chat. Returns an unsubscribe function. */
export function subscribeToChat(rideId: string, onMessage: (m: ChatMessage) => void) {
  const supabase = createClient();
  const channel = supabase
    .channel(`chat:${rideId}`)
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "messages", filter: `ride_id=eq.${rideId}` },
      (payload) => onMessage(payload.new as ChatMessage),
    )
    .subscribe();
  return () => {
    supabase.removeChannel(channel);
  };
}

/** Every ride whose chat I'm in: ones I host that have riders, and ones I've been accepted on. */
export async function loadMyChats(): Promise<ChatListItem[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  const me = auth.user?.id;
  if (!me) return [];

  const rideSelect = "*, host:profiles(full_name, class_year)";
  const [hosted, joined] = await Promise.all([
    supabase.from("rides").select(rideSelect).eq("host_id", me).gt("seats_filled", 0),
    supabase.from("ride_members").select(`ride:rides(${rideSelect})`).eq("user_id", me).eq("status", "accepted"),
  ]);
  if (hosted.error) throw hosted.error;
  if (joined.error) throw joined.error;

  const items: ChatListItem[] = [
    ...(hosted.data ?? []).map((ride) => ({ ride: ride as Ride, role: "host" as const, last: null })),
    ...(joined.data ?? [])
      .map((row) => (row as unknown as { ride: Ride | null }).ride)
      .filter((r): r is Ride => !!r)
      .map((ride) => ({ ride, role: "rider" as const, last: null })),
  ];
  if (items.length === 0) return items;

  // Latest message per ride (one small query; fine for a handful of rides).
  const { data: recent } = await supabase
    .from("messages")
    .select("*")
    .in(
      "ride_id",
      items.map((i) => i.ride.id),
    )
    .order("created_at", { ascending: false })
    .limit(200);
  for (const item of items) item.last = (recent ?? []).find((m) => m.ride_id === item.ride.id) ?? null;

  // Most recent activity first; rides with no messages yet sorted by departure.
  return items.sort((a, b) => {
    const ta = a.last?.created_at ?? "";
    const tb = b.last?.created_at ?? "";
    if (ta || tb) return tb.localeCompare(ta);
    return a.ride.depart_at.localeCompare(b.ride.depart_at);
  });
}
