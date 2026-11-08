/** Shared form pieces in the Denison style. */

export const inputClass =
  "mt-1.5 w-full rounded-[3px] border border-[#bbb] bg-white px-4 py-3 text-[17px] text-ink outline-none placeholder:text-[#888] focus:border-brand focus:ring-2 focus:ring-brand/15";

export const labelClass =
  "font-[family-name:var(--nf-display)] text-[14px] font-semibold uppercase tracking-[0.12em] text-ink";

export function PrimaryButton({
  busy,
  busyText = "One sec…",
  children,
}: {
  busy: boolean;
  busyText?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="btn w-full bg-brand py-3.5 text-[18px] text-white hover:bg-brand-dark disabled:opacity-60"
    >
      {busy ? busyText : children}
    </button>
  );
}
