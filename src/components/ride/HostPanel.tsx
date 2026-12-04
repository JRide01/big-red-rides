"use client";

import Link from "next/link";
import { useState } from "react";
import { cancelRide, setMemberStatus, type RideDetail } from "@/lib/ride-detail";
import type { MemberStatus, RideMember } from "@/lib/types";
import { Notice, SectionTitle, SmallButton, personName, returnTripHref, timeAgo } from "./shared";

/** What the host sees: incoming requests to accept/decline, who's in, and cancel. */
export function HostPanel({ detail, onChange }: { detail: RideDetail; onChange: () => void }) {
  const { ride, members } = detail;
  const isRequestPost = ride.kind === "request";
  const seatsLeft = Math.max(0, ride.seats - ride.seats_filled);
  const pending = members.filter((m) => m.status === "pending");
  const accepted = members.filter((m) => m.status === "accepted");
  const cancelled = ride.status === "cancelled";

  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);

  async function run(id: string, action: () => Promise<void>) {
    setBusyId(id);
    setError(null);
    try {
      await action();
      onChange();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  const decide = (m: RideMember, status: MemberStatus) => run(m.id, () => setMemberStatus(m.id, status));
  const canAccept = (m: RideMember) =>
    !cancelled && ride.status === "open" && (isRequestPost || m.seats <= seatsLeft);

  return (
    <section className="space-y-5">
      <div>
        <SectionTitle>{isRequestPost ? "Driver offers" : "Requests"}</SectionTitle>
        {pending.length === 0 ? (
          <p className="mt-1 font-serif text-[15px] italic">
            {cancelled ? "This ride is cancelled." : "No new requests yet. You'll see them here."}
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {pending.map((m) => (
              <li key={m.id} className="rounded-lg bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.04]">
                <div className="flex items-baseline justify-between gap-2">
                  <strong className="text-ink">{personName(m.user)}</strong>
                  <span className="text-[13px]">{timeAgo(m.created_at)}</span>
                </div>
                {!isRequestPost && (
                  <p className="text-[14px]">
                    Wants {m.seats} seat{m.seats > 1 ? "s" : ""}
                  </p>
                )}
                {m.note && <p className="mt-1 text-[15px]">&ldquo;{m.note}&rdquo;</p>}
                <div className="mt-2 flex items-center gap-2">
                  <SmallButton onClick={() => decide(m, "accepted")} disabled={busyId === m.id || !canAccept(m)}>
                    Accept
                  </SmallButton>
                  <SmallButton variant="outline" onClick={() => decide(m, "declined")} disabled={busyId === m.id}>
                    Decline
                  </SmallButton>
                  {!canAccept(m) && !cancelled && (
                    <span className="text-[13px]">{isRequestPost ? "Already filled" : "Not enough seats"}</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {accepted.length > 0 && (
        <div>
          <SectionTitle>{isRequestPost ? "Your driver" : "Who's in"}</SectionTitle>
          <Link
            href={`/rides/${ride.id}/chat`}
            className="btn mt-2 block bg-brand py-3 text-center text-[16px] text-white hover:bg-brand-dark"
          >
            Open group chat →
          </Link>
          <ul className="mt-3 space-y-1.5">
            {accepted.map((m) => (
              <li key={m.id} className="flex flex-wrap items-baseline justify-between gap-x-3 border-b border-line pb-1.5">
                <span>
                  <strong className="text-ink">{personName(m.user)}</strong>
                  {!isRequestPost && ` · ${m.seats} seat${m.seats > 1 ? "s" : ""}`}
                </span>
                {m.user?.email && (
                  <a className="text-[14px] font-semibold text-brand-dark underline" href={`mailto:${m.user.email}`}>
                    {m.user.email}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {!cancelled && new Date(ride.depart_at).getTime() > Date.now() && (
        <div className="grid grid-cols-2 gap-2">
          <Link
            href={`/post?edit=${ride.id}`}
            className="btn border-2 border-ink bg-white py-2.5 text-center text-[15px] text-ink hover:bg-[#f7f5f3]"
          >
            Edit details
          </Link>
          <Link
            href={returnTripHref(ride)}
            className="btn border-2 border-ink bg-white py-2.5 text-center text-[15px] text-ink hover:bg-[#f7f5f3]"
          >
            Post return trip
          </Link>
        </div>
      )}

            {error && <p className="border-l-4 border-brand bg-white p-3 text-[15px] text-brand-dark">{error}</p>}

      {!cancelled && (
        <div className="border-t border-line pt-4">
          {confirmCancel ? (
            <Notice tone="brand">
              Cancel this ride? Everyone who requested or joined will see it&apos;s cancelled. This can&apos;t be undone.
              <div className="mt-3 flex gap-2">
                <SmallButton onClick={() => run("cancel", () => cancelRide(ride.id))} disabled={busyId === "cancel"}>
                  Yes, cancel ride
                </SmallButton>
                <SmallButton variant="outline" onClick={() => setConfirmCancel(false)}>
                  Keep it
                </SmallButton>
              </div>
            </Notice>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmCancel(true)}
              className="text-[15px] font-semibold text-brand-dark underline underline-offset-2"
            >
              Cancel this ride
            </button>
          )}
        </div>
      )}
    </section>
  );
}
