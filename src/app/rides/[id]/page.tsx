"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AppPage } from "@/components/BottomNav";
import { ReportButton } from "@/components/ReportButton";
import { ShareButton } from "@/components/ShareButton";
import { Comments } from "@/components/ride/Comments";
import { HostPanel } from "@/components/ride/HostPanel";
import { JoinPanel } from "@/components/ride/JoinPanel";
import { Notice, personName } from "@/components/ride/shared";
import { KIND_PILL, KIND_STYLES, formatWhen, initials, priceLine, seatsLine } from "@/components/feed/RideCard";
import { loadRide, type RideDetail } from "@/lib/ride-detail";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { CATEGORY_LABELS, KIND_LABELS } from "@/lib/types";

export default function RidePage() {
  const { id } = useParams<{ id: string }>();
  const [detail, setDetail] = useState<RideDetail | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(() => {
    loadRide(id)
      .then((d) => {
        setDetail(d);
        setState(d ? "ready" : "missing");
      })
      .catch((e) => {
        setError(e.message ?? "Couldn't load this ride");
        setState("error");
      });
  }, [id]);

  useEffect(refresh, [refresh]);

  return (
    <AppPage>
      <div className="px-5 pt-5">
      <Link href="/" className="btn inline-flex items-center gap-1 text-[14px] text-brand-dark hover:text-brand">
        <span aria-hidden>←</span> All rides
      </Link>

      {state === "loading" && <div className="mt-6 h-64 animate-pulse rounded-md bg-[#e4dfdb]" />}
      {state === "missing" && (
        <div className="mt-10 text-center">
          <p className="display text-[30px] text-ink">Ride not found</p>
          <p className="mt-2 font-serif italic">It may have been deleted.</p>
        </div>
      )}
      {state === "error" && <p className="mt-6 border-l-4 border-brand bg-white p-3 text-brand-dark">{error}</p>}
      {state === "ready" && detail && <RideView detail={detail} onChange={refresh} />}
      </div>
    </AppPage>
  );
}

function RideView({ detail, onChange }: { detail: RideDetail; onChange: () => void }) {
  const { ride, me } = detail;
  const isHost = !!me && ride.host_id === me;
  const price = priceLine(ride);
  const style = KIND_STYLES[ride.kind];
  const departed = new Date(ride.depart_at).getTime() < Date.now();
  const badge =
    ride.status === "cancelled" ? "Cancelled" : departed ? "Departed" : ride.status === "full" ? "Full" : null;
  const when = formatWhen(ride.depart_at, ride.flexible_mins);
  const shareText =
    ride.kind === "request"
      ? `Can anyone give a ride to ${ride.destination}? ${when}.`
      : ride.kind === "split"
        ? `Splitting an Uber to ${ride.destination}, ${when}. Want in?`
        : `Ride to ${ride.destination}, ${when}. Seats open.`;
  const shareable = isSupabaseConfigured && ride.status === "open" && !departed;

  // Arriving straight from the Post form: nudge the host to share it.
  const [justPosted, setJustPosted] = useState(false);
  const [justEdited, setJustEdited] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("new") === "1") setJustPosted(true);
    if (params.get("edited") === "1") setJustEdited(true);
    if (params.has("new") || params.has("edited")) window.history.replaceState(null, "", window.location.pathname);
  }, []);

  return (
    <>
      {justEdited && (
        <p className="mt-4 border-l-4 border-gold bg-white p-3">
          <strong className="text-ink">Changes saved.</strong> Anyone who asked to join was emailed if the time or place
          changed.
        </p>
      )}
      {justPosted && shareable && (
        <div className="mt-4 border-l-4 border-gold bg-white p-4">
          <p>
            <strong className="text-ink">Your ride is posted.</strong> Share it in a group chat so people can find it.
          </p>
          <div className="mt-3">
            <ShareButton path={`/rides/${ride.id}`} title="Big Red Rides" text={shareText} variant="solid" label="Share this ride" />
          </div>
        </div>
      )}
      <header className="mt-4">
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 font-[family-name:var(--nf-display)] text-[12px] font-semibold uppercase tracking-[0.1em] ${KIND_PILL[ride.kind]}`}
          >
            {KIND_LABELS[ride.kind]}
          </span>
          <span className="font-[family-name:var(--nf-display)] text-[12px] font-semibold uppercase tracking-[0.1em] text-[#777]">
            {CATEGORY_LABELS[ride.category]}
          </span>
          {badge && (
            <span className="ml-auto rounded-full bg-ink px-2.5 py-0.5 font-[family-name:var(--nf-display)] text-[12px] font-semibold uppercase tracking-[0.1em] text-white">
              {badge}
            </span>
          )}
        </div>
        <h1 className="display mt-2.5 text-[40px] leading-[0.95] text-ink md:text-[52px]">{ride.destination}</h1>
      </header>

      <section className="mt-5 overflow-hidden rounded-lg bg-white shadow-[0_1px_2px_rgba(0,0,0,0.08),0_1px_3px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.04]">
        {/* Route: pickup → destination */}
        <div className="flex gap-3 px-5 pt-4">
          <div aria-hidden className="flex flex-col items-center pt-1.5">
            <span className="h-2.5 w-2.5 rounded-full border-2 border-ink" />
            <span className="my-1 w-0.5 flex-1 bg-[repeating-linear-gradient(to_bottom,#bbb_0_4px,transparent_4px_8px)]" />
            <span className={`h-2.5 w-2.5 rounded-full ${style.bar}`} />
          </div>
          <div className="min-w-0 flex-1 space-y-3 pb-1">
            <div>
              <p className="font-[family-name:var(--nf-display)] text-[12px] font-semibold uppercase tracking-[0.12em] text-[#777]">Pickup</p>
              <p className="font-semibold text-ink">{ride.origin}</p>
            </div>
            <div>
              <p className="font-[family-name:var(--nf-display)] text-[12px] font-semibold uppercase tracking-[0.12em] text-[#777]">Going to</p>
              <p className="font-semibold text-ink">{ride.destination}</p>
            </div>
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-2 border-t border-line/70">
          <Fact label="Leaving" value={formatWhen(ride.depart_at, ride.flexible_mins)} wide />
          <Fact label={ride.kind === "request" ? "Needs" : "Seats"} value={seatsLine(ride)} />
          <Fact label="Cost" value={price ?? (ride.kind === "request" ? "Open to offers" : "Price in chat")} />
        </dl>
        <div className="flex items-center gap-3 border-t border-line/70 bg-[#fcfbfa] px-5 py-3">
          <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-[13px] font-bold text-white">
            {initials(ride.host?.full_name)}
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="font-[family-name:var(--nf-display)] text-[12px] font-semibold uppercase tracking-[0.12em] text-[#777]">
              {ride.kind === "request" ? "Posted by" : "Host"}
            </p>
            <p className="truncate font-semibold text-ink">{isHost ? "You" : personName(ride.host)}</p>
          </div>
          {shareable && <ShareButton path={`/rides/${ride.id}`} title="Big Red Rides" text={shareText} />}
        </div>
      </section>

      {ride.notes && (
        <div className="mt-4 rounded-lg bg-white px-5 py-4 shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.04]">
          <p className="font-[family-name:var(--nf-display)] text-[12px] font-semibold uppercase tracking-[0.12em] text-[#777]">
            Notes
          </p>
          <p className="mt-1 whitespace-pre-line text-[15px] leading-relaxed text-ink">{ride.notes}</p>
        </div>
      )}

      {!isSupabaseConfigured && (
        <div className="mt-6">
          <Notice>
            <strong className="text-ink">Demo mode:</strong> joining and questions need Supabase connected.
          </Notice>
        </div>
      )}

      <div className="mt-8 space-y-10">
        {isSupabaseConfigured &&
          (isHost ? <HostPanel detail={detail} onChange={onChange} /> : <JoinPanel detail={detail} onChange={onChange} />)}
        {isSupabaseConfigured && <Comments detail={detail} onChange={onChange} />}
      </div>

      {isSupabaseConfigured && (
        <footer className="mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line pt-4">
          <Link href="/safety" className="text-[14px] text-[#777] underline underline-offset-4 hover:text-brand-dark">
            Safety guidelines
          </Link>
          {!isHost && <ReportButton rideId={ride.id} reportedUserId={ride.host_id} context="ride" subject="this ride" />}
        </footer>
      )}
    </>
  );
}

function Fact({ label, value, wide = false }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={`px-5 py-3 [&:not(:last-child)]:border-r [&:not(:last-child)]:border-line/70 ${wide ? "col-span-2 !border-r-0 border-b border-line/70" : ""}`}>
      <dt className="font-[family-name:var(--nf-display)] text-[12px] font-semibold uppercase tracking-[0.12em] text-[#777]">
        {label}
      </dt>
      <dd className="mt-0.5 font-semibold text-ink">{value}</dd>
    </div>
  );
}
