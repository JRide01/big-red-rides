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
    <div className="space-y-3">
      <input
        type="search"
        value={filters.search}
        onChange={(e) => set({ search: e.target.value })}
        placeholder="Where to? (CMH, Columbus, Boston…)"
        className="w-full rounded-[3px] border border-line bg-white px-4 py-2.5 text-[16px] text-ink outline-none placeholder:text-[#888] focus:border-brand"
      />

      {/* Post type: underlined tabs, like denison.edu section nav */}
      <div role="tablist" className="grid grid-cols-4 border-b border-line">
        {KIND_TABS.map((t) => {
          const active = filters.kind === t.value;
          return (
            <button
              key={t.value}
              role="tab"
              aria-selected={active}
              onClick={() => set({ kind: t.value as RideKind | "all" })}
              className={`btn -mb-px border-b-[3px] py-2 text-[15px] ${
                active ? "border-brand text-brand" : "border-transparent text-text"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Category chips (tap again to clear) */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {CATEGORIES.map(([value, label]) => {
          const active = filters.category === value;
          return (
            <button
              key={value}
              aria-pressed={active}
              onClick={() => set({ category: active ? "all" : value })}
              className={`btn shrink-0 border px-3 py-1.5 text-[14px] ${
                active ? "border-brand bg-brand text-white" : "border-[#bbb] bg-transparent text-ink"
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
