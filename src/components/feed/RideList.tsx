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
export function RideList({
  rides,
  render,
  columns = false,
}: {
  rides: Ride[];
  render: (ride: Ride) => React.ReactNode;
  /** Flow the day groups into 2–3 columns on wider screens (the main feed). */
  columns?: boolean;
}) {
  const groups: { label: string; rides: Ride[] }[] = [];
  for (const ride of rides) {
    const label = dayLabel(ride.depart_at);
    const last = groups[groups.length - 1];
    if (last?.label === label) last.rides.push(ride);
    else groups.push({ label, rides: [ride] });
  }

  return (
    // `columns`: day groups flow into newspaper-style columns on wide screens.
    <div className={columns ? "space-y-6 md:columns-2 md:gap-5 md:space-y-0 xl:columns-3" : "space-y-6"}>
      {groups.map((g) => (
        <section key={g.label} aria-label={g.label} className={`rise ${columns ? "md:mb-6 md:break-inside-avoid" : ""}`}>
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
