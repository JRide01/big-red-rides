import Link from "next/link";
import { CATEGORY_LABELS, KIND_LABELS, type Ride, type RideKind } from "@/lib/types";

// Left accent bar + label color per post type, from the Denison palette.
export const KIND_STYLES: Record<RideKind, { bar: string; label: string }> = {
  offer: { bar: "bg-brand", label: "text-brand" },
  request: { bar: "bg-gold", label: "text-[#8a6400]" },
  split: { bar: "bg-slate", label: "text-slate" },
};

export function formatWhen(iso: string, flexibleMins: number) {
  const d = new Date(iso);
  const day = d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  const time = d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  const flex = flexibleMins >= 60 ? ` ±${Math.round(flexibleMins / 60)}h` : flexibleMins > 0 ? ` ±${flexibleMins}m` : "";
  return `${day} · ${time}${flex}`;
}

export function priceLine(ride: Ride) {
  if (ride.kind === "offer") {
    if (ride.price_per_seat == null) return null;
    return ride.price_per_seat === 0 ? "Free" : `$${ride.price_per_seat}/seat`;
  }
  if (ride.kind === "split" && ride.est_total_cost != null) {
    // Host + everyone who fills the open spots splits the fare.
    const each = ride.est_total_cost / (ride.seats + 1);
    return `~$${Math.ceil(each)} each if full`;
  }
  return null;
}

export function seatsLine(ride: Ride) {
  const left = ride.seats - ride.seats_filled;
  if (ride.kind === "request") return `Needs ${ride.seats} seat${ride.seats > 1 ? "s" : ""}`;
  if (left <= 0) return "Full";
  const noun = ride.kind === "split" ? "spot" : "seat";
  return `${left} ${noun}${left > 1 ? "s" : ""} left`;
}

interface RideCardProps {
  ride: Ride;
  isMine?: boolean;
  /** Replace the action button with a status pill, e.g. "Requested" or "Going". */
  badge?: string;
  /** Use a click handler instead of a link (the /try sandbox). */
  onSelect?: () => void;
}

export function RideCard({ ride, isMine = false, badge, onSelect }: RideCardProps) {
  const full = ride.status === "full";
  const price = priceLine(ride);
  const action = ride.kind === "request" ? "Offer a ride" : "Request to join";
  const style = KIND_STYLES[ride.kind];
  const cls = `relative block w-full overflow-hidden rounded-md bg-white text-left shadow-[0_1px_3px_rgba(0,0,0,0.12)] transition-shadow hover:shadow-[0_2px_8px_rgba(0,0,0,0.18)] ${full && !badge ? "opacity-60" : ""}`;

  const body = (
    <>
      <span aria-hidden className={`absolute inset-y-0 left-0 w-1.5 ${style.bar}`} />
      <div className="py-4 pl-6 pr-4">
        <div className="flex items-center gap-2 font-[family-name:var(--nf-display)] text-[13px] font-semibold uppercase tracking-[0.12em]">
          <span className={style.label}>{KIND_LABELS[ride.kind]}</span>
          <span className="text-line">/</span>
          <span className="text-text">{CATEGORY_LABELS[ride.category]}</span>
        </div>

        <h2 className="display mt-1.5 text-[26px] text-ink">{ride.destination}</h2>
        <p className="mt-1 font-serif text-[15px] italic text-text">from {ride.origin}</p>
        <p className="mt-2 font-semibold text-ink">{formatWhen(ride.depart_at, ride.flexible_mins)}</p>

        {ride.notes && <p className="mt-1.5 line-clamp-2 text-[15px] leading-snug">{ride.notes}</p>}

        <div className="mt-4 flex items-end justify-between gap-3 border-t border-line pt-3">
          <div className="text-[15px] leading-tight">
            <span className="font-bold text-ink">{seatsLine(ride)}</span>
            {price && <span> · {price}</span>}
            <div className="mt-0.5 text-[13px]">
              {ride.host?.full_name ?? "Denison student"}
              {ride.host?.class_year ? ` '${String(ride.host.class_year).slice(2)}` : ""}
            </div>
          </div>
          {badge ? (
            <span className="btn shrink-0 bg-slate px-3 py-2 text-[14px] text-white">{badge}</span>
          ) : isMine ? (
            <span className="btn shrink-0 bg-gold px-3 py-2 text-[14px] text-ink">Your post</span>
          ) : (
            <span className={`btn shrink-0 px-4 py-2.5 text-[15px] text-white ${full ? "bg-[#bbb]" : "bg-brand"}`}>
              {full ? "Full" : `${action} →`}
            </span>
          )}
        </div>
      </div>
    </>
  );

  return onSelect ? (
    <button type="button" onClick={onSelect} className={cls}>
      {body}
    </button>
  ) : (
    <Link href={`/rides/${ride.id}`} className={cls}>
      {body}
    </Link>
  );
}
