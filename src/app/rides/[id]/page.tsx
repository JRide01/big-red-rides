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
import { KIND_STYLES, formatWhen, priceLine, seatsLine } from "@/components/feed/RideCard";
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
      <Link href="/" className="btn text-[14px] text-brand-dark">
        ← Back to rides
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
        <div className="flex items-center gap-2 font-[family-name:var(--nf-display)] text-[13px] font-semibold uppercase tracking-[0.12em]">
          <span className={style.label}>{KIND_LABELS[ride.kind]}</span>
          <span className="text-line">/</span>
          <span>{CATEGORY_LABELS[ride.category]}</span>
          {badge && <span className="btn ml-auto bg-ink px-2 py-0.5 text-[12px] text-white">{badge}</span>}
        </div>
        <h1 className="display mt-2 text-[40px] text-brand">{ride.destination}</h1>
        <div className="mt-1 flex items-center justify-between gap-3">
          <p className="font-serif italic">from {ride.origin}</p>
          {shareable && <ShareButton path={`/rides/${ride.id}`} title="Big Red Rides" text={shareText} />}
        </div>
      </header>

      <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-md bg-line shadow-[0_1px_3px_rgba(0,0,0,0.12)]">
        <Fact label="Leaving" value={formatWhen(ride.depart_at, ride.flexible_mins)} wide />
        <Fact label={ride.kind === "request" ? "Needs" : "Seats"} value={seatsLine(ride)} />
        <Fact label="Cost" value={price ?? (ride.kind === "request" ? "Open to offers" : "—")} />
        <Fact label={ride.kind === "request" ? "Posted by" : "Host"} value={isHost ? "You" : personName(ride.host)} wide />
      </dl>

      {ride.notes && (
        <p className="mt-4 whitespace-pre-line border-l-4 border-line bg-white p-3 text-[15px] text-ink">{ride.notes}</p>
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
    <div className={`bg-white px-4 py-3 ${wide ? "col-span-2" : ""}`}>
      <dt className="font-[family-name:var(--nf-display)] text-[12px] font-semibold uppercase tracking-[0.12em]">
        {label}
      </dt>
      <dd className="mt-0.5 font-semibold text-ink">{value}</dd>
    </div>
  );
}
