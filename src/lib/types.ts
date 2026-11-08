// Mirrors supabase/migrations/0001_init.sql
export type RideKind = "offer" | "request" | "split";
export type RideCategory = "airport" | "weekend" | "break" | "local";
export type RideStatus = "open" | "full" | "completed" | "cancelled";

export interface Ride {
  id: string;
  host_id: string;
  kind: RideKind;
  category: RideCategory;
  origin: string;
  destination: string;
  depart_at: string; // ISO timestamp
  flexible_mins: number;
  seats: number;
  seats_filled: number;
  price_per_seat: number | null;
  est_total_cost: number | null;
  notes: string | null;
  status: RideStatus;
  created_at: string;
  host: { full_name: string | null; class_year: number | null } | null;
}

export interface FeedFilters {
  kind: RideKind | "all";
  category: RideCategory | "all";
  search: string;
}

export const CATEGORY_LABELS: Record<RideCategory, string> = {
  airport: "Airport",
  weekend: "Weekend Trip",
  break: "Break Travel",
  local: "Local/Grocery",
};

export const KIND_LABELS: Record<RideKind, string> = {
  offer: "Offering",
  request: "Requesting",
  split: "Split Uber",
};
