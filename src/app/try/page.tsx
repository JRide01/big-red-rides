"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Wordmark } from "@/components/Wordmark";
import { Sandbox, type Task } from "@/components/sandbox/Sandbox";

const TASKS: { key: Task; label: string }[] = [
  { key: "filter", label: "Filter for airport rides" },
  { key: "open", label: "Open a ride to see the details" },
  { key: "join", label: "Request to join a ride" },
  { key: "post", label: "Post your own ride (try Split Uber)" },
  { key: "chat", label: "Send a message in a group chat" },
];

/** "Test it out": the app on sample data, no account needed. */
export default function TryPage() {
  const [done, setDone] = useState<Set<Task>>(new Set());
  const [run, setRun] = useState(0); // bump to reset the sandbox
  const [showSteps, setShowSteps] = useState(false);
  // Render one sandbox only: phone layout or laptop layout, whichever fits.
  const [desktop, setDesktop] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const mark = (t: Task) => setDone((d) => (d.has(t) ? d : new Set(d).add(t)));
  const reset = () => {
    setDone(new Set());
    setRun((n) => n + 1);
  };
  const allDone = done.size === TASKS.length;

  const checklist = (dark = false) => (
    <ol className="space-y-3">
      {TASKS.map((t, i) => {
        const ok = done.has(t.key);
        return (
          <li key={t.key} className="flex items-start gap-3">
            <span
              aria-hidden
              className={`display flex h-8 w-8 shrink-0 items-center justify-center text-[18px] ${
                ok ? "bg-brand text-white" : dark ? "border-2 border-white/40 text-white/80" : "border-2 border-ink/25 text-ink/60"
              }`}
            >
              {ok ? "✓" : i + 1}
            </span>
            <span
              className={`pt-1 text-[18px] leading-snug ${
                dark ? (ok ? "text-white/50 line-through" : "text-white") : ok ? "text-ink/50 line-through" : "text-ink"
              }`}
            >
              {t.label}
              <span className="sr-only">{ok ? " (done)" : ""}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );

  return (
    <div className="min-h-dvh bg-paper">
      {/* Phone: slim banner above a full-screen app */}
      {desktop === false && (
      <div>
        <div className="bg-ink px-4 py-2.5 text-white">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[14px]">
              <strong className="font-[family-name:var(--nf-display)] uppercase tracking-[0.12em] text-gold">Demo</strong>{" "}
              Sample data, nothing is saved.
            </p>
            <button type="button" onClick={() => setShowSteps((s) => !s)} className="btn shrink-0 text-[13px] text-white underline underline-offset-4">
              {showSteps ? "Hide" : `Try ${done.size}/${TASKS.length}`}
            </button>
          </div>
          {showSteps && (
            <div className="pb-2 pt-3">
              {checklist(true)}
              <div className="mt-4 flex gap-4 text-[14px]">
                <button type="button" onClick={reset} className="underline underline-offset-4">
                  Start over
                </button>
                <Link href="/about" className="underline underline-offset-4">
                  How it works
                </Link>
              </div>
            </div>
          )}
        </div>
        <div className="h-[calc(100dvh-44px)]">
          <Sandbox key={run} onTask={mark} />
        </div>
      </div>
      )}

      {/* Laptop: instructions beside a phone */}
      {desktop && (
      <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-16 px-8 py-10">
        <div>
          <div className="flex items-center gap-6">
            <Wordmark />
            <Link href="/about" className="btn text-[15px] text-brand-dark underline-offset-4 hover:underline">
              ← How it works
            </Link>
          </div>
          <h1 className="display mt-10 text-[88px] leading-[0.88] text-brand">
            Test it
            <br />
            out.
          </h1>
          <p className="mt-6 max-w-[34rem] text-[20px] leading-relaxed text-text">
            This is the real Big Red Rides app running on sample rides. Post a trip, request a seat, split an Uber, and
            chat. Other &ldquo;students&rdquo; answer automatically. Nothing you do here is saved or sent.
          </p>

          <h2 className="display mt-10 text-[26px] text-ink underline decoration-[4px] underline-offset-[10px]">
            Try these
          </h2>
          <div className="mt-6">{checklist()}</div>

          {allDone ? (
            <div className="mt-8 border-l-4 border-gold bg-white p-5">
              <p className="display text-[26px] text-ink">That&apos;s the whole loop.</p>
              <p className="mt-1 text-[17px]">Ready for real rides with real Denison students?</p>
              <Link href="/login" className="btn mt-4 inline-block bg-brand px-6 py-3 text-[17px] text-white hover:bg-brand-dark">
                Create an account →
              </Link>
            </div>
          ) : (
            <button type="button" onClick={reset} className="btn mt-8 text-[15px] text-[#777] underline underline-offset-4">
              Start over
            </button>
          )}
        </div>

        <div className="w-[390px] rounded-[44px] bg-[#1d1d1f] p-3 shadow-[0_30px_60px_rgba(0,0,0,0.3)]">
          <div className="relative h-[760px] overflow-hidden rounded-[34px]">
            <div className="absolute left-1/2 top-2 z-40 h-6 w-28 -translate-x-1/2 rounded-full bg-[#1d1d1f]" />
            <div className="h-full pt-9">
              <Sandbox key={run} onTask={mark} />
            </div>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
