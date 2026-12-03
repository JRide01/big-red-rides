import type { RideCategory } from "./types";

/**
 * One-tap destinations on the Post a ride form. Tapping one fills in the
 * destination and, if none is picked yet, the trip type. Anyone can still
 * type their own destination, so keep this list short.
 */
export const QUICK_PLACES: { label: string; destination: string; category: RideCategory }[] = [
  // Nearby
  { label: "CMH Airport", destination: "CMH – John Glenn Airport", category: "airport" },
  { label: "Lucky's Market", destination: "Lucky's Market – Granville", category: "local" },
  { label: "Newark", destination: "Newark, OH", category: "local" },
  { label: "Easton", destination: "Easton Town Center", category: "local" },
  { label: "Columbus / OSU", destination: "Ohio State (Columbus)", category: "weekend" },
  // Going home for break
  { label: "Cleveland", destination: "Cleveland, OH", category: "break" },
  { label: "Cincinnati", destination: "Cincinnati, OH", category: "break" },
  { label: "Chicago", destination: "Chicago, IL", category: "break" },
  { label: "Philadelphia", destination: "Philadelphia, PA", category: "break" },
  { label: "New York City", destination: "New York City, NY", category: "break" },
];

/** Common pickup spots on campus, as one-tap choices for "From". */
export const PICKUP_SPOTS = [
  "Slayter Union, Denison",
  "Curtis Dining Hall, Denison",
  "Huffman Dining Hall, Denison",
  "Downtown Granville",
];
