"use client";

import Link from "next/link";
import { useState } from "react";
import { inputClass, labelClass } from "@/components/ui";
import { requestToJoin, setMemberStatus, type RideDetail } from "@/lib/ride-detail";
import { Notice, SectionTitle, SmallButton, personName, returnTripHref } from "./shared";

/** What a non-host sees: request to join, or the status of their request. */
export function JoinPanel({ detail, onChange }: { detail: RideDetail; onChange: () => void }) {
  const { ride, me, members } = detail;
  const mine = members.find((m) => m.user_id === me);
  const isRequestPost = ride.kind === "request";
  const seatsLeft = Math.max(0, ride.seats - ride.seats_filled);
  const departed = new Date(ride.depart_at).getTime() < Date.now();
  const hostName = personName(ride.host);

  const [seats, setSeats] = useState(1);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
      onChange();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const errorBox = error && (
    <p className="mt-3 border-l-4 border-brand bg-white p-3 text-[15px] text-brand-dark">{error}</p>
  );

  // Already asked: show where things stand.
  if (mine) {
    const leave = () => run(() => setMemberStatus(mine.id, "left"));
    return (
      <section className="space-y-3">
        <SectionTitle>Your request</SectionTitle>
        {mine.status === "pending" && (
          <Notice>
            <strong className="text-ink">Request sent.</strong> Waiting for {hostName} to accept.
            <div className="mt-3">
              <SmallButton variant="outline" onClick={leave} disabled={busy}>
                Withdraw request
              </SmallButton>
            </div>
          </Notice>
        )}
        {mine.status === "accepted" && (
          <Notice tone="slate">
            <strong className="text-ink">You&apos;re in!</strong> {hostName} accepted you
            {!isRequestPost && ` for ${mine.seats} seat${mine.seats > 1 ? "s" : ""}`}.
            <Link
              href={`/rides/${ride.id}/chat`}
              className="btn mt-3 block bg-brand py-3 text-center text-[16px] text-white hover:bg-brand-dark"
            >
              Open group chat →
            </Link>
            {ride.host?.email && (
              <p className="mt-2 text-[14px]">
                Or email {hostName}:{" "}
                <a className="font-semibold text-brand-dark underline" href={`mailto:${ride.host.email}`}>
                  {ride.host.email}
                </a>
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <SmallButton variant="outline" onClick={leave} disabled={busy}>
                Leave this ride
              </SmallButton>
              <Link href={returnTripHref(ride, "request")} className="text-[14px] font-semibold text-brand-dark underline">
                Need a ride back? Post a request
              </Link>
            </div>
          </Notice>
        )}
        {mine.status === "declined" && (
          <Notice tone="brand">{hostName} couldn&apos;t fit you on this one. Check the feed for other rides.</Notice>
        )}
        {mine.status === "left" && <Notice>You left this ride.</Notice>}
        {errorBox}
      </section>
    );
  }

  // Can't join.
  const askInstead = (
    <Link
      href={`/post?${new URLSearchParams({ kind: "request", category: ride.category, from: ride.origin, to: ride.destination })}`}
      className="mt-2 block font-semibold text-brand-dark underline"
    >
      Post a request for this trip so drivers can find you →
    </Link>
  );
  if (ride.status === "cancelled")
    return (
      <Notice tone="brand">
        This ride was cancelled by {hostName}.{!departed && !isRequestPost && askInstead}
      </Notice>
    );
  if (departed) return <Notice>This ride has already left.</Notice>;
  if (ride.status !== "open")
    return (
      <Notice>
        {isRequestPost ? `${hostName} already has a ride.` : <>This ride is full.{askInstead}</>}
      </Notice>
    );

  // Request form.
  return (
    <section className="space-y-3">
      <SectionTitle>{isRequestPost ? "Offer to drive" : "Request to join"}</SectionTitle>
      <p className="font-serif text-[15px] italic">
        {isRequestPost
          ? `${hostName} will see your offer and can accept it.`
          : `${hostName} will see your request and can accept or decline.`}
      </p>

      {!isRequestPost && seatsLeft > 1 && (
        <div>
          <span className={labelClass}>Seats for</span>
          <div className="mt-1.5 flex w-40 items-center justify-between rounded-[3px] border border-[#bbb] bg-white">
            <button
              type="button"
              aria-label="Fewer seats"
              onClick={() => setSeats((s) => Math.max(1, s - 1))}
              disabled={seats <= 1}
              className="px-4 py-2 text-[22px] text-brand disabled:text-[#ccc]"
            >
              −
            </button>
            <span className="display text-[24px] text-ink" aria-live="polite">
              {seats}
            </span>
            <button
              type="button"
              aria-label="More seats"
              onClick={() => setSeats((s) => Math.min(seatsLeft, s + 1))}
              disabled={seats >= seatsLeft}
              className="px-4 py-2 text-[22px] text-brand disabled:text-[#ccc]"
            >
              +
            </button>
          </div>
        </div>
      )}

      <label className="block">
        <span className={labelClass}>Message (optional)</span>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          maxLength={500}
          placeholder={
            isRequestPost ? "When you can leave, what you'd charge for gas…" : "Luggage, where you'd like pickup…"
          }
          className={`${inputClass} resize-none`}
        />
      </label>

      <button
        type="button"
        disabled={busy || !me}
        onClick={() => run(() => requestToJoin(ride.id, me!, isRequestPost ? 1 : seats, note))}
        className="btn w-full bg-brand py-3.5 text-[18px] text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {busy ? "Sending…" : isRequestPost ? "Offer to drive →" : "Send request →"}
      </button>
      <p className="text-center text-[13px]">
        Riding together means following the{" "}
        <Link href="/safety" className="underline underline-offset-2">
          safety guidelines
        </Link>
        .
      </p>
      {errorBox}
    </section>
  );
}
