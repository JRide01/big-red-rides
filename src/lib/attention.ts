"use client";

import { useEffect, useState } from "react";
import { loadMyRides } from "./my-rides";
import type { Ride } from "./types";

/** What needs the student's attention: requests to review, and their next ride. */
export interface Attention {
  /** Join requests waiting on rides I host. */
  pending: number;
  /** The first ride on that pending list, to link straight to it. */
  pendingRideId: string | null;
  /** My soonest upcoming ride that's actually happening (I'm hosting it with riders, or I'm in). */
  next: { ride: Ride; role: "host" | "rider" } | null;
}

const EMPTY: Attention = { pending: 0, pendingRideId: null, next: null };

// Both nav bars and the feed ask at once; share one request for a short while.
let cache: { at: number; value: Promise<Attention> } | null = null;

async function fetchAttention(): Promise<Attention> {
  const mine = await loadMyRides();
  const waiting = mine.hosting.filter((h) => h.pending > 0);
  const candidates = [
    ...mine.hosting.filter((h) => h.going > 0).map((h) => ({ ride: h.ride, role: "host" as const })),
    ...mine.going.map((g) => ({ ride: g.ride, role: "rider" as const })),
  ].sort((a, b) => a.ride.depart_at.localeCompare(b.ride.depart_at));
  return {
    pending: waiting.reduce((n, h) => n + h.pending, 0),
    pendingRideId: waiting[0]?.ride.id ?? null,
    next: candidates[0] ?? null,
  };
}

export function loadAttention(): Promise<Attention> {
  if (!cache || Date.now() - cache.at > 20_000) {
    cache = { at: Date.now(), value: fetchAttention().catch(() => EMPTY) };
  }
  return cache.value;
}

/** Re-checks whenever `key` changes (e.g. the current page). */
export function useAttention(key?: string): Attention {
  const [value, setValue] = useState<Attention>(EMPTY);
  useEffect(() => {
    let live = true;
    loadAttention().then((v) => live && setValue(v));
    return () => {
      live = false;
    };
  }, [key]);
  return value;
}
