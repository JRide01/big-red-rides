"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AppPage } from "@/components/BottomNav";
import { formatWhen } from "@/components/feed/RideCard";
import { personName, timeAgo } from "@/components/ride/shared";
import { adminCancelRide, amIAdmin, loadReports, reasonLabel, resolveReport, type Report } from "@/lib/reports";

/** Admins only. The database enforces it too: non-admins get no reports back. */
export default function AdminPage() {
  const [admin, setAdmin] = useState<boolean | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [showResolved, setShowResolved] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState<string | null>(null);

  const refresh = useCallback(() => {
    loadReports()
      .then(setReports)
      .catch((e) => setError(e.message ?? "Couldn't load reports"));
  }, []);

  useEffect(() => {
    amIAdmin().then((ok) => {
      setAdmin(ok);
      if (ok) refresh();
    });
  }, [refresh]);

  async function run(key: string, action: () => Promise<void>) {
    setBusy(key);
    setError(null);
    try {
      await action();
      refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
      setConfirmCancel(null);
    }
  }

  const open = reports.filter((r) => r.status === "open");
  const resolved = reports.filter((r) => r.status === "resolved");

  return (
    <AppPage>
      <div className="px-5 pt-5">
        <h1 className="display text-[44px] text-brand">Admin</h1>

        {admin === null && <div className="mt-6 h-32 animate-pulse rounded-md bg-[#e4dfdb]" />}

        {admin === false && (
          <div className="mt-6 border-l-4 border-gold bg-white p-4">
            <p className="display text-[22px] text-ink">Admins only</p>
            <p className="mt-1">This page is for the people who review safety reports.</p>
            <Link href="/" className="btn mt-3 inline-block text-[15px] text-brand-dark underline underline-offset-4">
              Back to rides
            </Link>
          </div>
        )}

        {admin && (
          <>
            <p className="mt-1 font-serif italic">Safety reports from students. Newest first.</p>
            {error && <p className="mt-4 border-l-4 border-brand bg-white p-3 text-brand-dark">{error}</p>}

            <h2 className="display mt-6 text-[24px] text-ink">Open ({open.length})</h2>
            {open.length === 0 && <p className="mt-2 font-serif italic">Nothing waiting. Nice.</p>}
            <ul className="mt-3 space-y-3">
              {open.map((r) => (
                <ReportCard key={r.id} report={r}>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy === r.id}
                      onClick={() => run(r.id, () => resolveReport(r.id, true))}
                      className="btn bg-brand px-3 py-2 text-[14px] text-white disabled:opacity-50"
                    >
                      Mark resolved
                    </button>
                    {r.ride && r.ride.status !== "cancelled" &&
                      (confirmCancel === r.id ? (
                        <>
                          <button
                            type="button"
                            disabled={busy === r.id}
                            onClick={() => run(r.id, () => adminCancelRide(r.ride!.id))}
                            className="btn bg-ink px-3 py-2 text-[14px] text-white disabled:opacity-50"
                          >
                            Yes, cancel the ride
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancel(null)}
                            className="btn border border-[#bbb] bg-white px-3 py-2 text-[14px] text-ink"
                          >
                            Keep it
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancel(r.id)}
                          className="btn border border-[#bbb] bg-white px-3 py-2 text-[14px] text-ink"
                        >
                          Cancel ride…
                        </button>
                      ))}
                  </div>
                </ReportCard>
              ))}
            </ul>

            {resolved.length > 0 && (
              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => setShowResolved((s) => !s)}
                  aria-expanded={showResolved}
                  className="btn text-[15px] text-[#777]"
                >
                  {showResolved ? "▾" : "▸"} Resolved ({resolved.length})
                </button>
                {showResolved && (
                  <ul className="mt-3 space-y-3 opacity-80">
                    {resolved.map((r) => (
                      <ReportCard key={r.id} report={r}>
                        <button
                          type="button"
                          disabled={busy === r.id}
                          onClick={() => run(r.id, () => resolveReport(r.id, false))}
                          className="mt-2 text-[14px] text-brand-dark underline underline-offset-4"
                        >
                          Reopen
                        </button>
                      </ReportCard>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </AppPage>
  );
}

function ReportCard({ report: r, children }: { report: Report; children: React.ReactNode }) {
  return (
    <li className="rounded-lg bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.04]">
      <div className="flex items-baseline justify-between gap-2">
        <strong className="text-ink">{reasonLabel(r.reason)}</strong>
        <span className="shrink-0 text-[13px]">{timeAgo(r.created_at)}</span>
      </div>
      <p className="mt-1 text-[14px]">
        Reported a <strong className="text-ink">{r.context}</strong> · by {personName(r.reporter)}
        {r.reporter?.email && (
          <>
            {" "}
            (
            <a className="underline" href={`mailto:${r.reporter.email}`}>
              {r.reporter.email}
            </a>
            )
          </>
        )}
      </p>
      {r.reported && (
        <p className="text-[14px]">
          About: <strong className="text-ink">{personName(r.reported)}</strong>
          {r.reported.email ? ` (${r.reported.email})` : ""}
        </p>
      )}
      {r.ride ? (
        <p className="text-[14px]">
          Ride:{" "}
          <Link href={`/rides/${r.ride.id}`} className="font-semibold text-brand-dark underline">
            {r.ride.destination}
          </Link>{" "}
          · {formatWhen(r.ride.depart_at, 0)}
          {r.ride.status === "cancelled" && <strong className="text-brand-dark"> · Cancelled</strong>}
        </p>
      ) : (
        <p className="text-[14px]">Ride: deleted</p>
      )}
      {r.details && <p className="mt-2 border-l-4 border-line pl-3 text-[15px] text-ink">&ldquo;{r.details}&rdquo;</p>}
      {children}
    </li>
  );
}
