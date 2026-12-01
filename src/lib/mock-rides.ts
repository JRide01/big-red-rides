import type { Ride } from "./types";

// Sample data so the Feed works before Supabase is connected.
const inDays = (d: number, hour: number) => {
  const t = new Date();
  t.setDate(t.getDate() + d);
  t.setHours(hour, 0, 0, 0);
  return t.toISOString();
};

const base = {
  origin: "Denison University",
  flexible_mins: 0,
  status: "open" as const,
  created_at: new Date().toISOString(),
  price_per_seat: null,
  est_total_cost: null,
  notes: null,
};

export const MOCK_RIDES: Ride[] = [
  {
    ...base,
    id: "1",
    host_id: "u1",
    kind: "split",
    category: "airport",
    destination: "CMH – John Glenn Airport",
    depart_at: inDays(1, 6),
    seats: 3,
    seats_filled: 1,
    est_total_cost: 60,
    notes: "Flight at 9:15am. Booking an UberXL from Slayter.",
    host: { full_name: "Maya R.", class_year: 2027 },
  },
  {
    ...base,
    id: "2",
    host_id: "u2",
    kind: "offer",
    category: "weekend",
    destination: "Ohio State (Columbus)",
    depart_at: inDays(2, 16),
    flexible_mins: 30,
    seats: 3,
    seats_filled: 0,
    price_per_seat: 8,
    notes: "Heading to the game, back Sunday afternoon.",
    host: { full_name: "Jordan T.", class_year: 2026 },
  },
  {
    ...base,
    id: "3",
    host_id: "u3",
    kind: "request",
    category: "break",
    destination: "Boston, MA",
    depart_at: inDays(16, 9),
    flexible_mins: 240,
    seats: 1,
    seats_filled: 0,
    notes: "Thanksgiving break. Happy to split gas and drive a shift.",
    host: { full_name: "Sam K.", class_year: 2028 },
  },
  {
    ...base,
    id: "4",
    host_id: "u4",
    kind: "offer",
    category: "local",
    destination: "Lucky's Market – Granville",
    depart_at: inDays(0, 18),
    seats: 4,
    seats_filled: 2,
    price_per_seat: 0,
    notes: "Grocery run, free ride. Back in about an hour.",
    host: { full_name: "Priya S.", class_year: 2027 },
  },
  {
    ...base,
    id: "5",
    host_id: "u5",
    kind: "offer",
    category: "weekend",
    destination: "University of Michigan (Ann Arbor)",
    depart_at: inDays(4, 13),
    seats: 2,
    seats_filled: 2,
    status: "full",
    price_per_seat: 25,
    host: { full_name: "Alex P.", class_year: 2026 },
  },
  {
    ...base,
    id: "6",
    host_id: "u6",
    kind: "split",
    category: "break",
    destination: "CMH – John Glenn Airport",
    depart_at: inDays(17, 11),
    seats: 2,
    seats_filled: 0,
    est_total_cost: 55,
    host: { full_name: "Chris L.", class_year: 2029 },
  },
];
