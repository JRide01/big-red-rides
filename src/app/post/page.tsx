"use client";

import { AppPage } from "@/components/BottomNav";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PrimaryButton, inputClass, labelClass } from "@/components/ui";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { CATEGORY_LABELS, type RideCategory, type RideKind } from "@/lib/types";

const KINDS: { value: RideKind; label: string; hint: string }[] = [
  { value: "offer", label: "Offer", hint: "I'm driving and have empty seats." },
  { value: "request", label: "Request", hint: "I need a ride somewhere." },
  { value: "split", label: "Split Uber", hint: "I'm booking an Uber/Lyft and want people to split it." },
];

// One-tap destinations that also set the category.
const QUICK_PICKS: { label: string; destination: string; category: RideCategory }[] = [
  { label: "CMH Airport", destination: "CMH – John Glenn Airport", category: "airport" },
  { label: "Columbus / OSU", destination: "Ohio State (Columbus)", category: "weekend" },
  { label: "Easton", destination: "Easton Town Center", category: "local" },
  { label: "Kroger Newark", destination: "Kroger – Newark", category: "local" },
];

const FLEX_OPTIONS = [
  { value: 0, label: "Exact time" },
  { value: 30, label: "± 30 min" },
  { value: 60, label: "± 1 hour" },
  { value: 120, label: "± 2 hours" },
  { value: 240, label: "± 4 hours" },
];

// Seat limits per post type: drivers can offer more; Uber splits max out at 3 others.
const SEAT_LIMITS: Record<RideKind, { max: number; label: string }> = {
  offer: { max: 7, label: "Empty seats" },
  request: { max: 4, label: "Seats needed" },
  split: { max: 3, label: "Spots for others" },
};

/** "2026-11-09T14:30" in the student's local time, for the datetime input's min. */
function localInputValue(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function PostRidePage() {
  const router = useRouter();
  const [kind, setKind] = useState<RideKind>("offer");
  const [category, setCategory] = useState<RideCategory | null>(null);
  const [origin, setOrigin] = useState("Denison University");
  const [destination, setDestination] = useState("");
  const [departAt, setDepartAt] = useState("");
  const [flex, setFlex] = useState(0);
  const [seats, setSeats] = useState(1);
  const [price, setPrice] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const limits = SEAT_LIMITS[kind];
  const total = Number(price);
  const perPerson = kind === "split" && price !== "" && total > 0 ? Math.ceil(total / (seats + 1)) : null;

  function chooseKind(k: RideKind) {
    setKind(k);
    setSeats((s) => Math.min(s, SEAT_LIMITS[k].max));
    setPrice("");
  }

  function validate(): string | null {
    if (!category) return "Pick a trip type: Airport, Weekend Trip, Break Travel or Local/Grocery.";
    if (origin.trim().length < 2) return "Where are you leaving from?";
    if (destination.trim().length < 2) return "Where are you going?";
    if (!departAt) return "Pick a date and time.";
    if (new Date(departAt).getTime() < Date.now()) return "That time has already passed.";
    if (seats < 1 || seats > limits.max) return `${limits.label} must be between 1 and ${limits.max}.`;
    if (kind !== "request") {
      if (price === "") return kind === "offer" ? "Set a price per seat. Enter 0 if it's free." : "Enter the estimated total fare.";
      if (!Number.isFinite(total) || total < 0 || total > 9999) return "Enter a valid dollar amount.";
      if (kind === "split" && total === 0) return "Enter the estimated total fare, for example 60.";
    }
    if (notes.length > 1000) return "Notes are too long (1000 characters max).";
    return null;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const problem = validate();
    setError(problem);
    if (problem) return;

    setBusy(true);
    try {
      if (isSupabaseConfigured) {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return router.replace("/login");

        const { data: created, error } = await supabase
          .from("rides")
          .insert({
          host_id: user.id,
          kind,
          category,
          origin: origin.trim(),
          destination: destination.trim(),
          depart_at: new Date(departAt).toISOString(),
          flexible_mins: flex,
          seats,
          price_per_seat: kind === "offer" ? Math.round(total * 100) / 100 : null,
          est_total_cost: kind === "split" ? Math.round(total * 100) / 100 : null,
            notes: notes.trim() || null,
          })
          .select("id")
          .single();
        if (error) throw error;
        router.replace(`/rides/${created.id}?new=1`);
        router.refresh();
        return;
      }
      router.replace("/?posted=1");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <AppPage>
      <div className="px-5 pt-5">
      <h1 className="display text-[44px] text-brand">Post a ride</h1>
      <p className="mt-1 font-serif italic">Other Denison students will see this in the feed.</p>

      <form onSubmit={submit} className="mt-6 space-y-6" noValidate>
        {/* Post type */}
        <fieldset>
          <legend className={labelClass}>I want to…</legend>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {KINDS.map((k) => (
              <button
                key={k.value}
                type="button"
                aria-pressed={kind === k.value}
                onClick={() => chooseKind(k.value)}
                className={`btn border py-3 text-[16px] ${
                  kind === k.value ? "border-brand bg-brand text-white" : "border-[#bbb] bg-white text-ink"
                }`}
              >
                {k.label}
              </button>
            ))}
          </div>
          <p className="mt-2 font-serif text-[15px] italic">{KINDS.find((k) => k.value === kind)!.hint}</p>
        </fieldset>

        {/* Trip type */}
        <fieldset>
          <legend className={labelClass}>Trip type</legend>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {(Object.entries(CATEGORY_LABELS) as [RideCategory, string][]).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={category === value}
                onClick={() => setCategory(value)}
                className={`btn border py-2.5 text-[15px] ${
                  category === value ? "border-brand bg-brand text-white" : "border-[#bbb] bg-white text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Route */}
        <div className="space-y-4">
          <label className="block">
            <span className={labelClass}>From</span>
            <input value={origin} onChange={(e) => setOrigin(e.target.value)} maxLength={120} className={inputClass} />
          </label>
          <label className="block">
            <span className={labelClass}>To</span>
            <input
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="City, airport or address"
              maxLength={120}
              className={inputClass}
            />
          </label>
          <div className="flex flex-wrap gap-2">
            {QUICK_PICKS.map((q) => (
              <button
                key={q.label}
                type="button"
                onClick={() => {
                  setDestination(q.destination);
                  setCategory((c) => c ?? q.category);
                }}
                className="rounded-[3px] border border-line bg-white px-2.5 py-1 text-[14px] text-ink hover:border-brand"
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        {/* When */}
        <div className="space-y-4">
          <label className="block">
            <span className={labelClass}>Leaving</span>
            <input
              type="datetime-local"
              value={departAt}
              min={localInputValue(new Date())}
              onChange={(e) => setDepartAt(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className={labelClass}>Flexible?</span>
            <select value={flex} onChange={(e) => setFlex(Number(e.target.value))} className={inputClass}>
              {FLEX_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Seats + money */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className={labelClass}>{limits.label}</span>
            <div className="mt-1.5 flex items-center justify-between rounded-[3px] border border-[#bbb] bg-white">
              <button
                type="button"
                aria-label="Fewer"
                onClick={() => setSeats((s) => Math.max(1, s - 1))}
                className="px-4 py-2.5 text-[22px] text-brand disabled:text-[#ccc]"
                disabled={seats <= 1}
              >
                −
              </button>
              <span className="display text-[26px] text-ink" aria-live="polite">
                {seats}
              </span>
              <button
                type="button"
                aria-label="More"
                onClick={() => setSeats((s) => Math.min(limits.max, s + 1))}
                className="px-4 py-2.5 text-[22px] text-brand disabled:text-[#ccc]"
                disabled={seats >= limits.max}
              >
                +
              </button>
            </div>
          </div>

          {kind !== "request" && (
            <label className="block">
              <span className={labelClass}>{kind === "offer" ? "Price per seat" : "Total fare (est.)"}</span>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 mt-[3px] -translate-y-1/2 text-ink">$</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="1"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder={kind === "offer" ? "0 = free" : "60"}
                  className={`${inputClass} pl-8`}
                />
              </div>
            </label>
          )}
        </div>
        {perPerson !== null && (
          <p className="-mt-3 font-serif text-[15px] italic">
            About <strong className="not-italic text-ink">${perPerson} each</strong> if all {seats} spot{seats > 1 ? "s" : ""}{" "}
            fill (you + {seats}).
          </p>
        )}

        <label className="block">
          <span className={labelClass}>Notes (optional)</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            maxLength={1000}
            placeholder={
              kind === "offer"
                ? "Pickup spot, luggage room, when you're coming back…"
                : kind === "split"
                  ? "Flight time, where you'll get picked up…"
                  : "Flight time, how much luggage, happy to chip in for gas…"
            }
            className={`${inputClass} resize-none`}
          />
        </label>

        <PrimaryButton busy={busy} busyText="Posting…">
          Post it →
        </PrimaryButton>

        <div aria-live="polite" className="min-h-6 text-[15px]">
          {error && <p className="border-l-4 border-brand bg-white p-3 text-brand-dark">{error}</p>}
        </div>
      </form>
      </div>
    </AppPage>
  );
}
