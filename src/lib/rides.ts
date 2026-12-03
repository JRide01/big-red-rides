import { createClient, isSupabaseConfigured } from "./supabase/client";
import { MOCK_RIDES } from "./mock-rides";
import type { FeedFilters, Ride } from "./types";

/** Upcoming open/full rides matching the filters, soonest first. */
export async function fetchRides(filters: FeedFilters): Promise<Ride[]> {
  if (!isSupabaseConfigured) return filterMock(filters);

  const supabase = createClient();
  let query = supabase
    .from("rides")
    .select("*, host:profiles(full_name, class_year)")
    .in("status", ["open", "full"])
    .gte("depart_at", new Date().toISOString())
    .order("depart_at", { ascending: true })
    .limit(100);

  if (filters.kind !== "all") query = query.eq("kind", filters.kind);
  if (filters.category !== "all") query = query.eq("category", filters.category);
  // Search the destination, pickup spot and notes ("CMH" also finds "flight out of CMH").
  const term = filters.search.trim().replace(/[%,()*]/g, "");
  if (term) query = query.or(`destination.ilike.%${term}%,origin.ilike.%${term}%,notes.ilike.%${term}%`);

  const { data, error } = await query;
  if (error) throw error;
  return data as Ride[];
}

/**
 * Upcoming open rides whose destination looks like `destination`, to show
 * "Already going that way?" on the Post form. Matches on the main
 * name ("Cleveland, OH" → "Cleveland"), so small differences still match.
 */
export async function findSimilarRides(destination: string): Promise<Ride[]> {
  // The name before any comma, dash or bracket: "Ohio State (Columbus)" → "Ohio State".
  const word = destination.split(/[,(–—]| - /)[0].trim().replace(/[%,()*]/g, "");
  if (word.length < 3) return [];
  if (!isSupabaseConfigured) {
    return MOCK_RIDES.filter((r) => r.destination.toLowerCase().includes(word.toLowerCase())).slice(0, 3);
  }
  const { data, error } = await createClient()
    .from("rides")
    .select("*, host:profiles(full_name, class_year)")
    .eq("status", "open")
    .gte("depart_at", new Date().toISOString())
    .ilike("destination", `%${word}%`)
    .order("depart_at", { ascending: true })
    .limit(3);
  if (error) throw error;
  return data as Ride[];
}

function filterMock({ kind, category, search }: FeedFilters): Ride[] {
  const term = search.trim().toLowerCase();
  return MOCK_RIDES.filter(
    (r) =>
      (kind === "all" || r.kind === kind) &&
      (category === "all" || r.category === category) &&
      (!term || [r.destination, r.origin, r.notes ?? ""].some((t) => t.toLowerCase().includes(term))),
  ).sort((a, b) => a.depart_at.localeCompare(b.depart_at));
}
