import { MOCK_RIDES } from "./mock-rides";
import type { Ride } from "./types";

// Extra made-up rides so the "Test it out" sandbox feels like a busy week.
const inDays = (d: number, hour: number, min = 0) => {
  const t = new Date();
  t.setDate(t.getDate() + d);
  t.setHours(hour, min, 0, 0);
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

const EXTRA: Ride[] = [
  {
    ...base,
    id: "s7",
    host_id: "u7",
    kind: "split",
    category: "weekend",
    destination: "Short North, Columbus",
    depart_at: inDays(5, 19),
    seats: 3,
    seats_filled: 1,
    est_total_cost: 48,
    notes: "Concert at Newport. Splitting an Uber there, figuring out the ride back together.",
    host: { full_name: "Ava M.", class_year: 2028 },
  },
  {
    ...base,
    id: "s8",
    host_id: "u8",
    kind: "offer",
    category: "break",
    destination: "Pittsburgh, PA",
    depart_at: inDays(16, 12),
    flexible_mins: 120,
    seats: 3,
    seats_filled: 1,
    price_per_seat: 20,
    notes: "Driving home for Thanksgiving. Room for one big suitcase each.",
    host: { full_name: "Ben W.", class_year: 2026 },
  },
  {
    ...base,
    id: "s9",
    host_id: "u9",
    kind: "request",
    category: "local",
    destination: "Target – Newark",
    depart_at: inDays(1, 15, 30),
    flexible_mins: 60,
    seats: 1,
    seats_filled: 0,
    notes: "Need to grab dorm stuff. Happy to pay for gas + coffee.",
    host: { full_name: "Leah G.", class_year: 2029 },
  },
];

export const SAMPLE_RIDES: Ride[] = [...MOCK_RIDES, ...EXTRA].sort((a, b) => a.depart_at.localeCompare(b.depart_at));

/** Made-up students who "request" and "reply" in the sandbox. */
export const SAMPLE_PEOPLE = [
  { name: "Jordan T.", year: 2026 },
  { name: "Priya S.", year: 2027 },
  { name: "Sam K.", year: 2028 },
];
