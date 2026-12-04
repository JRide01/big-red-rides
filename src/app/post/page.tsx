"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppPage } from "@/components/BottomNav";
import { formatWhen, seatsLine } from "@/components/feed/RideCard";
import { PrimaryButton, inputClass, labelClass } from "@/components/ui";
import { PICKUP_SPOTS, QUICK_PLACES } from "@/lib/places";
import { notify } from "@/lib/ride-detail";
import { findSimilarRides } from "@/lib/rides";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { CATEGORY_LABELS, KIND_LABELS, type Ride, type RideCategory, type RideKind } from "@/lib/types";

const KINDS: { value: RideKind; label: string; hint: string }[] = [
  { value: "offer", label: "Offer", hint: "I'm driving and have empty seats." },
  { value: "request", label: "Request", hint: "I need a ride somewhere." },
  { value: "split", label: "Split Uber", hint: "I'm booking an Uber/Lyft and want people to split it." },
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

const CATEGORIES = Object.keys(CATEGORY_LABELS) as RideCategory[];

/** "2026-11-09T14:30" in the student's local time, for the datetime input. */
function localInputValue(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/**
 * Post a ride, or edit one (/post?edit=<id>).
 * Can also be prefilled, e.g. "Post the return trip" links here with
 * ?from=…&to=…&kind=…&category=…
 */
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

  // Editing an existing ride.
  const [editing, setEditing] = useState<Ride | null>(null);
  const [loadingEdit, setLoadingEdit] = useState(false);
  // Upcoming rides already going the same way (only when posting new).
  const [similar, setSimilar] = useState<Ride[]>([]);

  const limits = SEAT_LIMITS[kind];
  // Can't drop below the seats people already have.
  const minSeats = editing && kind !== "request" ? Math.max(1, editing.seats_filled) : 1;
  const total = Number(price);
  const perPerson = kind === "split" && price !== "" && total > 0 ? Math.ceil(total / (seats + 1)) : null;

  // Read ?edit= or prefill values from the address.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const editId = params.get("edit");
    if (editId) {
      if (!isSupabaseConfigured) return;
      setLoadingEdit(true);
      (async () => {
        const supabase = createClient();
        const [{ data: auth }, { data: ride }] = await Promise.all([
          supabase.auth.getUser(),
          supabase.from("rides").select("*").eq("id", editId).maybeSingle(),
        ]);
        setLoadingEdit(false);
        if (!ride || ride.host_id !== auth.user?.id) {
          setError("You can only edit rides you posted.");
          return;
        }
        const r = ride as Ride;
        setEditing(r);
        setKind(r.kind);
        setCategory(r.category);
        setOrigin(r.origin);
        setDestination(r.destination);
        setDepartAt(localInputValue(new Date(r.depart_at)));
        setFlex(r.flexible_mins);
        setSeats(r.seats);
        setPrice(
          r.kind === "offer" && r.price_per_seat != null
            ? String(r.price_per_seat)
            : r.kind === "split" && r.est_total_cost != null
              ? String(r.est_total_cost)
              : "",
        );
        setNotes(r.notes ?? "");
      })();
      return;
    }
    const k = params.get("kind") as RideKind | null;
    if (k && k in SEAT_LIMITS) setKind(k);
    const c = params.get("category") as RideCategory | null;
    if (c && CATEGORIES.includes(c)) setCategory(c);
    if (params.get("from")) setOrigin(params.get("from")!.slice(0, 120));
    if (params.get("to")) setDestination(params.get("to")!.slice(0, 120));
  }, []);

  // While typing a destination, look for rides already going there.
  useEffect(() => {
    if (editing) return;
    const term = destination.trim();
    if (term.length < 3) return setSimilar([]);
    let cancelled = false;
    const t = setTimeout(() => {
      findSimilarRides(term)
        .then((rides) => !cancelled && setSimilar(rides))
        .catch(() => !cancelled && setSimilar([]));
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [destination, editing]);

  function chooseKind(k: RideKind) {
    if (editing) return;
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
    if (seats < minSeats || seats > limits.max) return `${limits.label} must be between ${minSeats} and ${limits.max}.`;
    // Price is optional: people can sort it out in the group chat.
    if (kind !== "request" && price !== "") {
      if (!Number.isFinite(total) || total < 0 || total > 9999) return "Enter a valid dollar amount, or leave it blank.";
    }
    if (notes.length > 1000) return "Notes are too long (1000 characters max).";
    return null;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const problem = validate();
    setError(problem);
    if (problem) return;

    const fields = {
      category,
      origin: origin.trim(),
      destination: destination.trim(),
      depart_at: new Date(departAt).toISOString(),
      flexible_mins: flex,
      seats,
      price_per_seat: kind === "offer" && price !== "" ? Math.round(total * 100) / 100 : null,
      est_total_cost: kind === "split" && price !== "" && total > 0 ? Math.round(total * 100) / 100 : null,
      notes: notes.trim() || null,
    };

    setBusy(true);
    try {
      if (!isSupabaseConfigured) {
        router.replace("/?posted=1");
        router.refresh();
        return;
      }
      const supabase = createClient();

      if (editing) {
        // Reopen or fill the ride if the seat count changed.
        const status =
          editing.status === "cancelled"
            ? "cancelled"
            : kind !== "request" && editing.seats_filled >= seats
              ? "full"
              : "open";
        const { error } = await supabase
          .from("rides")
          .update({ ...fields, status })
          .eq("id", editing.id);
        if (error) throw error;
        // Tell riders if something they planned around changed.
        const moved =
          fields.depart_at !== new Date(editing.depart_at).toISOString() ||
          fields.flexible_mins !== editing.flexible_mins ||
          fields.origin !== editing.origin ||
          fields.destination !== editing.destination;
        if (moved) void notify("updated", editing.id);
        router.replace(`/rides/${editing.id}?edited=1`);
        router.refresh();
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return router.replace("/login");
      const { data: created, error } = await supabase
        .from("rides")
        .insert({ ...fields, host_id: user.id, kind })
        .select("id")
        .single();
      if (error) throw error;
      router.replace(`/rides/${created.id}?new=1`);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const chip =
    "rounded-full border border-[#d8d1cb] bg-paper px-3 py-1 text-[13px] text-ink transition-colors hover:border-ink";
  const choice = (on: boolean) =>
    `btn border transition-colors ${on ? "border-brand bg-brand text-white shadow-[0_2px_6px_rgba(200,16,46,0.25)]" : "border-[#d8d1cb] bg-paper text-ink hover:border-ink"}`;

  return (
    <AppPage>
      <div className="px-4 pt-5 md:px-5">
        {editing && (
          <Link href={`/rides/${editing.id}`} className="btn inline-flex items-center gap-1 text-[14px] text-brand-dark hover:text-brand">
            <span aria-hidden>←</span> Back to ride
          </Link>
        )}
        <h1 className="display text-[44px] text-brand md:text-[52px]">{editing ? "Edit ride" : "Post a ride"}</h1>
        <p className="mt-1 font-serif italic">
          {editing
            ? "If you change the time or place, everyone who asked to join gets an email."
            : "Takes about 30 seconds. Other Denison students will see it in the feed."}
        </p>

        {loadingEdit && <div className="mt-6 h-64 animate-pulse rounded-lg bg-[#e4dfdb]" />}

        <form onSubmit={submit} className={`mt-5 space-y-3 ${loadingEdit ? "hidden" : ""}`} noValidate>
          {/* 1. What */}
          <FormSection step={1} title="What are you posting?">
            <div className="grid grid-cols-3 gap-2">
              {KINDS.map((k) => (
                <button
                  key={k.value}
                  type="button"
                  aria-pressed={kind === k.value}
                  onClick={() => chooseKind(k.value)}
                  disabled={!!editing && kind !== k.value}
                  className={`${choice(kind === k.value)} py-3 text-[15px] disabled:opacity-40`}
                >
                  {k.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[14px] text-[#666]">
              {editing ? "The post type can't be changed. Cancel and repost if you need to." : KINDS.find((k) => k.value === kind)!.hint}
            </p>
            <p className={`${labelClass} mt-4`}>Trip type</p>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {(Object.entries(CATEGORY_LABELS) as [RideCategory, string][]).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={category === value}
                  onClick={() => setCategory(value)}
                  className={`${choice(category === value)} py-2.5 text-[14px]`}
                >
                  {label}
                </button>
              ))}
            </div>
          </FormSection>

          {/* 2. Where */}
          <FormSection step={2} title="Where?">
            <label className="block">
              <span className={labelClass}>Pickup spot</span>
              <input value={origin} onChange={(e) => setOrigin(e.target.value)} maxLength={120} className={inputClass} />
            </label>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {PICKUP_SPOTS.map((p) => (
                <button key={p} type="button" onClick={() => setOrigin(p)} className={chip}>
                  {p.replace(", Denison", "")}
                </button>
              ))}
            </div>
            <label className="mt-4 block">
              <span className={labelClass}>Going to</span>
              <input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="City, airport or address"
                maxLength={120}
                className={inputClass}
              />
            </label>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_PLACES.map((q) => (
                <button
                  key={q.label}
                  type="button"
                  onClick={() => {
                    setDestination(q.destination);
                    setCategory((c) => c ?? q.category);
                  }}
                  className={chip}
                >
                  {q.label}
                </button>
              ))}
            </div>

            {similar.length > 0 && (
              <div className="rise mt-4 rounded-lg border border-gold/70 bg-[#fff8e1] p-3">
                <p className="text-[14px]">
                  <b className="text-ink">Already going that way?</b> Join one of these instead of posting a new ride.
                </p>
                <ul className="mt-2 space-y-1.5">
                  {similar.map((r) => (
                    <li key={r.id}>
                      <Link
                        href={`/rides/${r.id}`}
                        className="flex items-center gap-3 rounded-md bg-white px-3 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.08)] transition-shadow hover:shadow-[0_2px_8px_rgba(0,0,0,0.14)]"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold text-ink">{r.destination}</span>
                          <span className="block text-[13px] text-[#666]">
                            {KIND_LABELS[r.kind]} · {formatWhen(r.depart_at, r.flexible_mins)} · {seatsLine(r)}
                          </span>
                        </span>
                        <span aria-hidden className="text-brand">→</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </FormSection>

          {/* 3. When */}
          <FormSection step={3} title="When?">
            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <label className="block">
                <span className={labelClass}>Leaving</span>
                <input
                  type="datetime-local"
                  value={departAt}
                  min={localInputValue(new Date())}
                  // The minute can differ between the server render and the phone.
                  suppressHydrationWarning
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
          </FormSection>

          {/* 4. Seats, cost, notes */}
          <FormSection step={4} title="The details">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className={labelClass}>{limits.label}</span>
                <div className="mt-1.5 flex items-center justify-between rounded-[3px] border border-[#bbb] bg-white">
                  <button
                    type="button"
                    aria-label="Fewer"
                    onClick={() => setSeats((s) => Math.max(minSeats, s - 1))}
                    className="px-4 py-2.5 text-[22px] text-brand disabled:text-[#ccc]"
                    disabled={seats <= minSeats}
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
                {minSeats > 1 && <p className="mt-1 text-[13px]">{minSeats} already taken</p>}
              </div>

              {kind !== "request" && (
                <label className="block">
                  <span className={labelClass}>
                    {kind === "offer" ? "Price / seat" : "Total fare"}{" "}
                    <span className="font-normal normal-case tracking-normal text-[#999]">optional</span>
                  </span>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-4 top-1/2 mt-[3px] -translate-y-1/2 text-ink">$</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="1"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder={kind === "offer" ? "0 = free" : "e.g. 60"}
                      className={`${inputClass} pl-8`}
                    />
                  </div>
                </label>
              )}
            </div>
            {kind !== "request" && (
              <p className="mt-2 text-[14px] text-[#666]">
                {perPerson !== null ? (
                  <>
                    About <strong className="text-ink">${perPerson} each</strong> if all {seats} spot{seats > 1 ? "s" : ""} fill
                    (you + {seats}).
                  </>
                ) : price === "" ? (
                  "No price? That's fine. Work it out in the group chat."
                ) : null}
              </p>
            )}

            <label className="mt-4 block">
              <span className={labelClass}>
                Notes <span className="font-normal normal-case tracking-normal text-[#999]">optional</span>
              </span>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                maxLength={1000}
                placeholder={
                  kind === "offer"
                    ? "Luggage room, music, when you're coming back…"
                    : kind === "split"
                      ? "Flight time, how much luggage…"
                      : "Flight time, how much luggage, happy to chip in for gas…"
                }
                className={`${inputClass} resize-none`}
              />
            </label>
          </FormSection>

          <div className="pt-2">
            <PrimaryButton busy={busy} busyText={editing ? "Saving…" : "Posting…"}>
              {editing ? "Save changes →" : "Post it →"}
            </PrimaryButton>
          </div>

          <div aria-live="polite" className="min-h-6 text-[15px]">
            {error && <p className="rounded-md border-l-4 border-brand bg-white p-3 text-brand-dark">{error}</p>}
          </div>
        </form>
      </div>
    </AppPage>
  );
}

/** One numbered white card on the Post form. */
function FormSection({ step, title, children }: { step: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.04] md:p-5">
      <h2 className="mb-3 flex items-center gap-2.5">
        <span className="display flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[13px] text-white">{step}</span>
        <span className="display text-[20px] text-ink">{title}</span>
      </h2>
      {children}
    </section>
  );
}
