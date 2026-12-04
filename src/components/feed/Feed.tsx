"use client";

import { useEffect, useState } from "react";
import { fetchRides } from "@/lib/rides";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { FeedFilters, Ride } from "@/lib/types";
import Link from "next/link";
import { formatWhen } from "./RideCard";
import { useAttention } from "@/lib/attention";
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
  const [welcome, setWelcome] = useState(false);

  // Who's signed in (to mark your own posts), and whether we just came from /post.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("posted") === "1") setJustPosted(true);
    if (params.get("welcome") === "1") setWelcome(true);
    if (params.has("posted") || params.has("welcome")) window.history.replaceState(null, "", "/");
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
        <AttentionBar />
      </header>
      <div className="sticky top-0 z-10 border-b border-line bg-paper/95 px-4 pb-3 pt-3 backdrop-blur md:top-16">
        <FilterBar filters={filters} onChange={setFilters} />
      </div>

      <main className="space-y-3 px-4 py-4">
        {welcome && (
          <div className="rise flex flex-wrap items-center gap-x-4 gap-y-2 rounded-md border-l-4 border-gold bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.12)]">
            <p className="flex-1 leading-snug">
              <b className="text-ink">You&apos;re in. Welcome to Big Red Rides!</b>
              <span className="block text-[15px]">Join a ride below, or post your own trip in about 30 seconds.</span>
            </p>
            <Link href="/post" className="btn bg-brand px-4 py-2.5 text-[15px] text-white hover:bg-brand-dark">
              Post a ride →
            </Link>
            <button type="button" onClick={() => setWelcome(false)} aria-label="Dismiss" className="text-[20px] leading-none text-[#999]">
              ×
            </button>
          </div>
        )}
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
          <EmptyFeed search={filters.search.trim()} filtered={filters.kind !== "all" || filters.category !== "all"} />
        )}
      </main>

    </AppPage>
  );
}

/** Requests waiting on your rides, and your next ride, right at the top of the feed. */
function AttentionBar() {
  const { pending, pendingRideId, next } = useAttention("feed");
  if (!isSupabaseConfigured || (!pending && !next)) return null;
  return (
    <div className="grid gap-2 md:grid-cols-2">
      {pending > 0 && pendingRideId && (
        <Link
          href={`/rides/${pendingRideId}`}
          className="rise flex items-center gap-3 rounded-md border-l-4 border-brand bg-white p-3 shadow-[0_1px_3px_rgba(0,0,0,0.12)] hover:shadow-[0_2px_8px_rgba(0,0,0,0.18)]"
        >
          <span className="display flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-[18px] text-white">
            {pending}
          </span>
          <span className="flex-1 leading-snug">
            <b className="text-ink">
              {pending === 1 ? "Someone wants" : `${pending} people want`} to join your ride
            </b>
            <span className="block text-[14px]">Tap to accept or decline</span>
          </span>
          <span aria-hidden className="text-brand">→</span>
        </Link>
      )}
      {next && (
        <Link
          href={`/rides/${next.ride.id}/chat`}
          className="rise flex items-center gap-3 rounded-md border-l-4 border-slate bg-white p-3 shadow-[0_1px_3px_rgba(0,0,0,0.12)] hover:shadow-[0_2px_8px_rgba(0,0,0,0.18)]"
        >
          <span className="flex-1 leading-snug">
            <span className="font-[family-name:var(--nf-display)] text-[12px] font-semibold uppercase tracking-[0.12em] text-slate">
              Up next{next.role === "host" ? " · You're hosting" : ""}
            </span>
            <b className="block text-ink">{next.ride.destination}</b>
            <span className="block text-[14px]">{formatWhen(next.ride.depart_at, next.ride.flexible_mins)}</span>
          </span>
          <span className="btn shrink-0 bg-slate px-3 py-2 text-[14px] text-white">Group chat →</span>
        </Link>
      )}
    </div>
  );
}

/** No rides (yet, or for this search): offer the obvious next steps. */
function EmptyFeed({ search, filtered }: { search: string; filtered: boolean }) {
  const requestHref = search ? `/post?${new URLSearchParams({ kind: "request", to: search })}` : "/post?kind=request";
  return (
    <div className="mx-auto max-w-md py-12 text-center">
      <p className="display text-[28px] text-ink">{search || filtered ? "No rides match" : "No rides yet"}</p>
      <p className="mt-2 font-serif italic">
        {search
          ? `Nobody's posted a ride to “${search}” yet. Ask for one and drivers can find you.`
          : "Be the first. Post a ride or ask for one, and share it in your group chats."}
      </p>
      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        <Link href={requestHref} className="btn bg-brand py-3 text-[16px] text-white hover:bg-brand-dark">
          {search ? `Request a ride to ${search.length > 18 ? "there" : search}` : "Request a ride"}
        </Link>
        <Link href="/post" className="btn border-2 border-ink bg-white py-3 text-[16px] text-ink hover:bg-[#f7f5f3]">
          Offer a ride
        </Link>
      </div>
    </div>
  );
}
