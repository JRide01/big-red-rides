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
    if (ride.price_per_seat == null) return "Price in chat";
    return ride.price_per_seat === 0 ? "Free" : `$${ride.price_per_seat}/seat`;
  }
  if (ride.kind === "split" && ride.est_total_cost != null) {
    // Host + everyone who fills the open spots splits the fare.
    const each = ride.est_total_cost / (ride.seats + 1);
    return `~$${Math.ceil(each)} each if full`;
  }
  if (ride.kind === "split") return "Split the fare in chat";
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

/** "Priya S." → "PS", for the little avatar circle. */
export function initials(name: string | null | undefined) {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "DU";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

export const KIND_PILL: Record<RideKind, string> = {
  offer: "bg-[#fbe7ea] text-brand-dark",
  request: "bg-[#fdf1cc] text-[#7a5800]",
  split: "bg-[#e3edf4] text-slate",
};

export function RideCard({ ride, isMine = false, badge, onSelect }: RideCardProps) {
  const full = ride.status === "full";
  const price = priceLine(ride);
  const action = ride.kind === "request" ? "Offer a ride" : full ? "View" : "Join";
  const style = KIND_STYLES[ride.kind];
  const hostName = ride.host?.full_name ?? "Denison student";
  const year = ride.host?.class_year ? ` '${String(ride.host.class_year).slice(2)}` : "";
  const cls = `group relative block w-full overflow-hidden rounded-lg bg-white text-left shadow-[0_1px_2px_rgba(0,0,0,0.08),0_1px_3px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.04] transition-[box-shadow,transform] duration-150 hover:-translate-y-px hover:shadow-[0_6px_16px_rgba(0,0,0,0.12)] ${full && !badge ? "opacity-70" : ""}`;

  const body = (
    <>
      <span aria-hidden className={`absolute inset-y-0 left-0 w-1 ${style.bar}`} />
      <div className="px-5 pb-3.5 pt-4">
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-2 py-0.5 font-[family-name:var(--nf-display)] text-[12px] font-semibold uppercase tracking-[0.1em] ${KIND_PILL[ride.kind]}`}
          >
            {KIND_LABELS[ride.kind]}
          </span>
          <span className="font-[family-name:var(--nf-display)] text-[12px] font-semibold uppercase tracking-[0.1em] text-[#777]">
            {CATEGORY_LABELS[ride.category]}
          </span>
          {(badge || isMine || full) && (
            <span
              className={`ml-auto rounded-full px-2 py-0.5 font-[family-name:var(--nf-display)] text-[12px] font-semibold uppercase tracking-[0.1em] ${
                badge ? "bg-slate text-white" : isMine ? "bg-gold text-ink" : "bg-[#e6e1dd] text-[#555]"
              }`}
            >
              {badge ?? (isMine ? "Your post" : "Full")}
            </span>
          )}
        </div>

        <h2 className="display mt-2 text-[25px] leading-[1.02] text-ink">{ride.destination}</h2>
        <p className="mt-1 text-[14px] text-[#666]">
          from <span className="font-semibold text-text">{ride.origin}</span>
        </p>

        <p className="mt-2.5 flex items-center gap-1.5 text-[15px] font-semibold text-ink">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden className="text-brand">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          {formatWhen(ride.depart_at, ride.flexible_mins)}
        </p>

        {ride.notes && <p className="mt-2 line-clamp-2 text-[14px] leading-snug text-[#555]">{ride.notes}</p>}
      </div>

      <div className="flex items-center gap-3 border-t border-line/70 bg-[#fcfbfa] px-5 py-2.5">
        <span
          aria-hidden
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-white"
        >
          {initials(ride.host?.full_name)}
        </span>
        <span className="min-w-0 flex-1 truncate text-[14px] text-text">
          {hostName}
          {year}
        </span>
        <span className="shrink-0 text-right text-[13px] leading-tight">
          <span className="block font-bold text-ink">{seatsLine(ride)}</span>
          {price && <span className="block text-[#666]">{price}</span>}
        </span>
        {!badge && !isMine && (
          <span
            className={`shrink-0 font-[family-name:var(--nf-display)] text-[14px] font-semibold uppercase tracking-[0.08em] transition-transform group-hover:translate-x-0.5 ${
              full ? "text-[#999]" : "text-brand"
            }`}
          >
            {action} →
          </span>
        )}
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
