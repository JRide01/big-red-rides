"use client";

import { CATEGORY_LABELS, type FeedFilters, type RideCategory, type RideKind } from "@/lib/types";

const KIND_TABS: { value: FeedFilters["kind"]; label: string }[] = [
  { value: "all", label: "All" },
  { value: "offer", label: "Offers" },
  { value: "request", label: "Requests" },
  { value: "split", label: "Splits" },
];

const CATEGORIES = Object.entries(CATEGORY_LABELS) as [RideCategory, string][];

interface Props {
  filters: FeedFilters;
  onChange: (next: FeedFilters) => void;
}

export function FilterBar({ filters, onChange }: Props) {
  const set = (patch: Partial<FeedFilters>) => onChange({ ...filters, ...patch });

  return (
    <div className="space-y-2.5 md:flex md:flex-wrap md:items-center md:gap-x-4 md:gap-y-2.5 md:space-y-0">
      {/* Search */}
      <div className="relative md:w-80 md:shrink-0">
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#888]"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="search"
          value={filters.search}
          onChange={(e) => set({ search: e.target.value })}
          placeholder="Where to? CMH, Columbus, Chicago…"
          aria-label="Search rides"
          className="w-full rounded-full border border-line bg-white py-2.5 pl-10 pr-10 text-[16px] text-ink shadow-[0_1px_2px_rgba(0,0,0,0.04)] outline-none transition placeholder:text-[#999] focus:border-brand focus:ring-2 focus:ring-brand/15 [&::-webkit-search-cancel-button]:hidden"
        />
        {filters.search && (
          <button
            type="button"
            onClick={() => set({ search: "" })}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[18px] text-[#888] hover:bg-paper hover:text-ink"
          >
            ×
          </button>
        )}
      </div>

      {/* Post type: segmented control */}
      <div role="tablist" aria-label="Post type" className="grid grid-cols-4 rounded-full bg-[#e6e1dd] p-1 md:w-[380px] md:shrink-0">
        {KIND_TABS.map((t) => {
          const active = filters.kind === t.value;
          return (
            <button
              key={t.value}
              role="tab"
              aria-selected={active}
              onClick={() => set({ kind: t.value as RideKind | "all" })}
              className={`btn rounded-full py-1.5 text-[14px] transition-colors ${
                active ? "bg-white text-brand shadow-[0_1px_3px_rgba(0,0,0,0.12)]" : "text-[#555] hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Trip type chips (tap again to clear) */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:basis-full md:px-0 xl:basis-auto">
        {CATEGORIES.map(([value, label]) => {
          const active = filters.category === value;
          return (
            <button
              key={value}
              aria-pressed={active}
              onClick={() => set({ category: active ? "all" : value })}
              className={`btn shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] transition-colors ${
                active ? "border-ink bg-ink text-white" : "border-[#cfc8c2] bg-white/60 text-ink hover:border-ink"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
