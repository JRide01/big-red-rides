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
  const term = filters.search.trim().replace(/[%,()]/g, "");
  if (term) query = query.ilike("destination", `%${term}%`);

  const { data, error } = await query;
  if (error) throw error;
  return data as Ride[];
}

function filterMock({ kind, category, search }: FeedFilters): Ride[] {
  const term = search.trim().toLowerCase();
  return MOCK_RIDES.filter(
    (r) =>
      (kind === "all" || r.kind === kind) &&
      (category === "all" || r.category === category) &&
      (!term || r.destination.toLowerCase().includes(term)),
  ).sort((a, b) => a.depart_at.localeCompare(b.depart_at));
}
