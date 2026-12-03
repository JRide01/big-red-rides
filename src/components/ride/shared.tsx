import type { Person } from "@/lib/types";

export function personName(p: Person | null | undefined) {
  if (!p) return "Denison student";
  const year = p.class_year ? ` '${String(p.class_year).slice(2)}` : "";
  return `${p.full_name ?? "Denison student"}${year}`;
}

export function timeAgo(iso: string) {
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="display text-[24px] text-ink">{children}</h2>;
}

export function Notice({ tone = "gold", children }: { tone?: "gold" | "brand" | "slate"; children: React.ReactNode }) {
  const border = tone === "brand" ? "border-brand" : tone === "slate" ? "border-slate" : "border-gold";
  return <div className={`border-l-4 ${border} bg-white p-3 text-[15px]`}>{children}</div>;
}

export function SmallButton({
  onClick,
  disabled,
  variant = "primary",
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  variant?: "primary" | "outline";
  children: React.ReactNode;
}) {
  const style =
    variant === "primary"
      ? "bg-brand text-white hover:bg-brand-dark"
      : "border border-[#bbb] bg-white text-ink hover:border-brand";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`btn px-3 py-2 text-[14px] disabled:opacity-50 ${style}`}
    >
      {children}
    </button>
  );
}

/** A Post form prefilled with the same trip, reversed. */
export function returnTripHref(ride: { kind: string; category: string; origin: string; destination: string }, kind = ride.kind) {
  const q = new URLSearchParams({ kind, category: ride.category, from: ride.destination, to: ride.origin });
  return `/post?${q}`;
}
