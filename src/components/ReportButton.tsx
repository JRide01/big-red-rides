"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { REASONS, submitReport, type ReportContext, type ReportReason } from "@/lib/reports";

interface Props {
  rideId: string | null;
  reportedUserId?: string | null;
  context: ReportContext;
  /** What's being reported, e.g. "this ride" or "this chat". */
  subject: string;
  className?: string;
}

/** A quiet "Report" link that opens a short form. Reports go privately to the admins. */
export function ReportButton({ rideId, reportedUserId = null, context, subject, className = "" }: Props) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);

  // Escape closes; focus returns to the Report link.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function close() {
    setOpen(false);
    setError(null);
    if (sent) {
      setSent(false);
      setReason(null);
      setDetails("");
    }
    opener.current?.focus();
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!reason) return setError("Pick a reason.");
    setBusy(true);
    setError(null);
    try {
      await submitReport({ rideId, reportedUserId, context, reason, details });
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        ref={opener}
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-1.5 text-[14px] text-[#777] underline underline-offset-4 hover:text-brand-dark ${className}`}
      >
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M5 21V4M5 4h11l-1.5 4L16 12H5" />
        </svg>
        Report {subject}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center" onClick={close}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-title"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-lg bg-paper p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-lg"
          >
            {sent ? (
              <div className="py-4 text-center">
                <p id="report-title" className="display text-[28px] text-ink">
                  Report sent
                </p>
                <p className="mt-2 text-[16px]">
                  Thank you. An admin reviews every report, and the person you reported won&apos;t be told who sent it.
                </p>
                <p className="mt-2 text-[15px]">If you&apos;re in danger right now, call 911.</p>
                <button type="button" onClick={close} autoFocus className="btn mt-5 bg-brand px-6 py-3 text-[16px] text-white">
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={send} noValidate>
                <div className="flex items-start justify-between gap-3">
                  <h2 id="report-title" className="display text-[28px] text-ink">
                    Report {subject}
                  </h2>
                  <button type="button" onClick={close} aria-label="Close" className="px-2 text-[26px] leading-none text-[#777]">
                    ×
                  </button>
                </div>
                <p className="mt-1 text-[15px]">
                  Reports are private and go to the Big Red Rides admins.{" "}
                  <Link href="/safety" className="font-semibold text-brand-dark underline">
                    Safety guidelines
                  </Link>
                </p>

                <fieldset className="mt-4 space-y-2">
                  <legend className="sr-only">Reason</legend>
                  {REASONS.map((r) => (
                    <label
                      key={r.value}
                      className={`flex cursor-pointer items-center gap-3 rounded-[3px] border bg-white px-3 py-2.5 text-[16px] text-ink ${
                        reason === r.value ? "border-brand ring-2 ring-brand/15" : "border-[#bbb]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="reason"
                        value={r.value}
                        checked={reason === r.value}
                        onChange={() => setReason(r.value)}
                        className="h-4 w-4 accent-[var(--brand)]"
                      />
                      {r.label}
                    </label>
                  ))}
                </fieldset>

                <label className="mt-4 block">
                  <span className="font-[family-name:var(--nf-display)] text-[13px] font-semibold uppercase tracking-[0.12em] text-ink">
                    What happened? (optional)
                  </span>
                  <textarea
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    rows={3}
                    maxLength={1000}
                    className="mt-1.5 w-full resize-none rounded-[3px] border border-[#bbb] bg-white px-3 py-2.5 text-[16px] text-ink outline-none focus:border-brand"
                  />
                </label>

                {error && <p className="mt-3 border-l-4 border-brand bg-white p-3 text-[15px] text-brand-dark">{error}</p>}

                <div className="mt-4 flex gap-2">
                  <button type="submit" disabled={busy} className="btn flex-1 bg-brand py-3 text-[16px] text-white disabled:opacity-60">
                    {busy ? "Sending…" : "Send report"}
                  </button>
                  <button type="button" onClick={close} className="btn border border-[#bbb] bg-white px-5 py-3 text-[16px] text-ink">
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
