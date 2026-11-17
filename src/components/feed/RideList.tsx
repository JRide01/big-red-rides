import type { Ride } from "@/lib/types";

/** "Today", "Tomorrow", or "Fri, Nov 20" for a ride's departure day. */
export function dayLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === tomorrow.toDateString()) return "Tomorrow";
  return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

/** Rides (already sorted by departure) grouped under day headings. */
export function RideList({ rides, render }: { rides: Ride[]; render: (ride: Ride) => React.ReactNode }) {
  const groups: { label: string; rides: Ride[] }[] = [];
  for (const ride of rides) {
    const label = dayLabel(ride.depart_at);
    const last = groups[groups.length - 1];
    if (last?.label === label) last.rides.push(ride);
    else groups.push({ label, rides: [ride] });
  }

  return (
    <div className="space-y-6">
      {groups.map((g) => (
        <section key={g.label} aria-label={g.label} className="rise">
          <h2 className="mb-2 flex items-center gap-3 font-[family-name:var(--nf-display)] text-[14px] font-semibold uppercase tracking-[0.16em] text-ink">
            {g.label}
            <span aria-hidden className="h-px flex-1 bg-line" />
            <span className="font-normal tracking-normal text-[#777]">
              {g.rides.length} ride{g.rides.length > 1 ? "s" : ""}
            </span>
          </h2>
          <div className="space-y-3">{g.rides.map(render)}</div>
        </section>
      ))}
    </div>
  );
}
