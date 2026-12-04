"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppPage } from "@/components/BottomNav";
import { KIND_STYLES, formatWhen } from "@/components/feed/RideCard";
import { loadMyRides, type MyRides } from "@/lib/my-rides";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { KIND_LABELS, type Ride } from "@/lib/types";

export default function MyRidesPage() {
  const [data, setData] = useState<MyRides | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showPast, setShowPast] = useState(false);

  useEffect(() => {
    loadMyRides()
      .then(setData)
      .catch((e) => setError(e.message ?? "Couldn't load your rides"));
  }, []);

  const nothing =
    data && !data.hosting.length && !data.requested.length && !data.going.length && !data.past.length;

  return (
    <AppPage>
      <div className="px-5 pt-5">
        <h1 className="display text-[44px] text-brand">My rides</h1>
        <p className="mt-1 font-serif italic">Rides you&apos;re hosting, waiting on, or going on.</p>

        {!isSupabaseConfigured && (
          <p className="mt-6 border-l-4 border-gold bg-white p-3">Demo mode: My Rides needs Supabase connected.</p>
        )}
        {error && <p className="mt-6 border-l-4 border-brand bg-white p-3 text-brand-dark">{error}</p>}
        {!data && !error && isSupabaseConfigured && <div className="mt-6 h-32 animate-pulse rounded-md bg-[#e4dfdb]" />}

        {nothing && isSupabaseConfigured && (
          <div className="mt-12 text-center">
            <p className="display text-[26px] text-ink">Nothing yet</p>
            <p className="mt-2 font-serif italic">Post a ride, or request to join one from the Rides tab.</p>
            <Link href="/" className="btn mt-5 inline-block bg-brand px-5 py-3 text-[16px] text-white">
              Browse rides →
            </Link>
          </div>
        )}

        {data && (
          <div className="mt-6 space-y-8">
            {data.going.length > 0 && (
              <Section title="Going" hint="You've been accepted">
                {data.going.map(({ ride, seats }) => (
                  <Row
                    key={ride.id}
                    ride={ride}
                    badge={{ text: "Going", tone: "slate" }}
                    detail={ride.kind === "request" ? "You're driving" : `${seats} seat${seats > 1 ? "s" : ""}`}
                    href={`/rides/${ride.id}/chat`}
                    cta="Chat →"
                  />
                ))}
              </Section>
            )}

            {data.hosting.length > 0 && (
              <Section title="Hosting" hint="Rides you posted">
                {data.hosting.map(({ ride, pending, going }) => (
                  <Row
                    key={ride.id}
                    ride={ride}
                    badge={pending ? { text: `${pending} new request${pending > 1 ? "s" : ""}`, tone: "brand" } : undefined}
                    detail={
                      ride.kind === "request"
                        ? going
                          ? "Driver found"
                          : "Looking for a driver"
                        : `${ride.seats_filled}/${ride.seats} ${ride.kind === "split" ? "spots" : "seats"} filled`
                    }
                  />
                ))}
              </Section>
            )}

            {data.requested.length > 0 && (
              <Section title="Requested" hint="Waiting for the host to answer">
                {data.requested.map(({ ride }) => (
                  <Row key={ride.id} ride={ride} badge={{ text: "Pending", tone: "gold" }} />
                ))}
              </Section>
            )}

            {data.past.length > 0 && (
              <section>
                <button
                  type="button"
                  onClick={() => setShowPast((s) => !s)}
                  aria-expanded={showPast}
                  className="btn text-[15px] text-[#777]"
                >
                  {showPast ? "▾" : "▸"} Past &amp; closed ({data.past.length})
                </button>
                {showPast && (
                  <ul className="mt-3 space-y-2 opacity-75">
                    {data.past.map(({ ride, role }) => (
                      <Row
                        key={ride.id}
                        ride={ride}
                        detail={
                          ride.status === "cancelled"
                            ? "Cancelled"
                            : role === "host"
                              ? "You hosted"
                              : role === "declined"
                                ? "Not accepted"
                                : role === "left"
                                  ? "You left"
                                  : "Departed"
                        }
                      />
                    ))}
                  </ul>
                )}
              </section>
            )}
          </div>
        )}
      </div>
    </AppPage>
  );
}

function Section({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="flex items-baseline justify-between">
        <h2 className="display text-[24px] text-ink">{title}</h2>
        <span className="font-serif text-[14px] italic">{hint}</span>
      </div>
      <ul className="mt-2 space-y-2">{children}</ul>
    </section>
  );
}

const TONES = {
  brand: "bg-brand text-white",
  gold: "bg-gold text-ink",
  slate: "bg-slate text-white",
};

function Row({
  ride,
  badge,
  detail,
  href,
  cta,
}: {
  ride: Ride;
  badge?: { text: string; tone: keyof typeof TONES };
  detail?: string;
  href?: string;
  cta?: string;
}) {
  return (
    <li>
      <Link
        href={href ?? `/rides/${ride.id}`}
        className="relative block overflow-hidden rounded-lg bg-white py-3 pl-5 pr-3 shadow-[0_1px_2px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.04] transition-shadow hover:shadow-[0_6px_16px_rgba(0,0,0,0.12)]"
      >
        <span aria-hidden className={`absolute inset-y-0 left-0 w-1.5 ${KIND_STYLES[ride.kind].bar}`} />
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-[family-name:var(--nf-display)] text-[12px] font-semibold uppercase tracking-[0.1em]">
              {KIND_LABELS[ride.kind]}
            </p>
            <p className="display truncate text-[20px] text-ink">{ride.destination}</p>
            <p className="text-[14px]">{formatWhen(ride.depart_at, ride.flexible_mins)}</p>
            {detail && <p className="text-[14px] font-semibold text-ink">{detail}</p>}
          </div>
          <div className="flex shrink-0 flex-col items-end gap-2">
            {badge && <span className={`btn px-1.5 py-0.5 text-[11px] ${TONES[badge.tone]}`}>{badge.text}</span>}
            {cta && <span className="btn text-[14px] text-brand">{cta}</span>}
          </div>
        </div>
      </Link>
    </li>
  );
}
