"use client";

import { useEffect, useState } from "react";
import { fetchRides } from "@/lib/rides";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { FeedFilters, Ride } from "@/lib/types";
import { AppPage } from "../BottomNav";
import { Wordmark } from "../Wordmark";
import { FilterBar } from "./FilterBar";
import { RideCard } from "./RideCard";
import { RideList } from "./RideList";

const DEFAULT_FILTERS: FeedFilters = { kind: "all", category: "all", search: "" };

export function Feed() {
  const [filters, setFilters] = useState<FeedFilters>(DEFAULT_FILTERS);
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [myId, setMyId] = useState<string | null>(null);
  const [justPosted, setJustPosted] = useState(false);

  // Who's signed in (to mark your own posts), and whether we just came from /post.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("posted") === "1") {
      setJustPosted(true);
      window.history.replaceState(null, "", "/");
    }
    if (!isSupabaseConfigured) return;
    createClient()
      .auth.getUser()
      .then(({ data }) => setMyId(data.user?.id ?? null));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    // Small delay so typing in the search box doesn't fire a query per keystroke.
    const t = setTimeout(() => {
      fetchRides(filters)
        .then((data) => !cancelled && (setRides(data), setError(null)))
        .catch((e) => !cancelled && setError(e.message ?? "Couldn't load rides"))
        .finally(() => !cancelled && setLoading(false));
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [filters]);

  return (
    <AppPage wide>
      <header className="space-y-4 px-4 pb-1 pt-4">
        <div className="flex items-center justify-between md:hidden">
          <Wordmark />
          {!isSupabaseConfigured && <span className="btn bg-gold px-2 py-0.5 text-[12px] text-ink">Sample data</span>}
        </div>
        <div>
          <h1 className="display text-[44px] text-brand md:text-[60px]">Find a ride</h1>
          <p className="mt-1 font-serif italic">Airport runs, weekend trips and break travel, all off the Hill.</p>
        </div>
      </header>
      <div className="sticky top-0 z-10 border-b border-line bg-paper/95 px-4 pb-3 pt-3 backdrop-blur md:top-16">
        <FilterBar filters={filters} onChange={setFilters} />
      </div>

      <main className="space-y-3 px-4 py-4">
        {justPosted && (
          <p className="border-l-4 border-gold bg-white p-3 text-[15px]">
            {isSupabaseConfigured ? (
              <>
                <strong className="text-ink">Your ride is posted.</strong> It&apos;s marked &ldquo;Your post&rdquo; below.
              </>
            ) : (
              <>
                <strong className="text-ink">Demo mode:</strong> posts aren&apos;t saved until Supabase is connected.
              </>
            )}
          </p>
        )}
        {error && <p className="rounded-[3px] border-l-4 border-brand bg-white p-3 text-[15px] text-brand-dark">{error}</p>}

        {loading && rides.length === 0
          ? <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-44 animate-pulse rounded-md bg-[#e4dfdb]" />)}
            </div>
          : <RideList columns rides={rides} render={(ride) => <RideCard key={ride.id} ride={ride} isMine={ride.host_id === myId} />} />}

        {!loading && !error && rides.length === 0 && (
          <div className="py-14 text-center">
            <p className="display text-[28px] text-ink">No rides yet</p>
            <p className="mt-2 font-serif italic">Be the first. Post a request and others can find you.</p>
          </div>
        )}
      </main>

    </AppPage>
  );
}
