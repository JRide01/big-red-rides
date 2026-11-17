"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/Wordmark";
import { Sandbox, type SandboxHandle, type Task } from "@/components/sandbox/Sandbox";

const TASKS: { key: Task; label: string }[] = [
  { key: "filter", label: "Filter for airport rides" },
  { key: "open", label: "Open a ride to see the details" },
  { key: "join", label: "Request to join a ride" },
  { key: "post", label: "Post your own ride (try Split Uber)" },
  { key: "chat", label: "Send a message in a group chat" },
];

/** The automatic walkthrough: each step drives the sandbox and shows a caption. */
const DEMO: { caption: string; run: (h: SandboxHandle) => void; wait: number }[] = [
  { caption: "Filtering for airport rides", run: (h) => h.filterCategory("airport"), wait: 1800 },
  {
    caption: "Opening a split Uber to the airport",
    run: (h) => h.openFirst((r) => r.kind === "split" && r.category === "airport" && r.status === "open"),
    wait: 2200,
  },
  { caption: "Requesting a seat. The host gets an email", run: (h) => h.join(), wait: 3400 },
  { caption: "Accepted! Opening the private group chat", run: (h) => h.openChat(), wait: 1600 },
  { caption: "Messaging the group about pickup", run: (h) => h.send("Can I bring a big suitcase?"), wait: 2800 },
  { caption: "Now posting your own ride", run: (h) => h.openPost(), wait: 2000 },
  { caption: "Split Uber to CMH: $60, about $15 each", run: (h) => h.postSample(), wait: 4800 },
  { caption: "A student asked to join. Accepting them", run: (h) => h.acceptFirst(), wait: 2600 },
  { caption: "That's Big Red Rides. Your turn: tap anything!", run: (h) => h.goFeed(), wait: 3000 },
];

/** "Test it out": the app on sample data, no account needed. */
export default function TryPage() {
  const [done, setDone] = useState<Set<Task>>(new Set());
  const [run, setRun] = useState(0); // bump to reset the sandbox
  const [showSteps, setShowSteps] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [caption, setCaption] = useState<string | null>(null);
  const [touched, setTouched] = useState(false); // has the visitor clicked inside the phone yet?
  const sandbox = useRef<SandboxHandle>(null);

  // Render one sandbox only: phone layout or laptop layout, whichever fits.
  const [desktop, setDesktop] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Play the walkthrough step by step; stopping (or leaving) cancels it.
  useEffect(() => {
    if (!playing) return;
    let cancelled = false;
    (async () => {
      await new Promise((r) => setTimeout(r, 400)); // let the fresh sandbox mount
      for (const step of DEMO) {
        if (cancelled || !sandbox.current) return;
        setCaption(step.caption);
        step.run(sandbox.current);
        await new Promise((r) => setTimeout(r, step.wait));
      }
      if (!cancelled) {
        setPlaying(false);
        setCaption(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [playing, run]);

  const mark = (t: Task) => setDone((d) => (d.has(t) ? d : new Set(d).add(t)));
  const stop = () => {
    setPlaying(false);
    setCaption(null);
  };
  const reset = () => {
    stop();
    setDone(new Set());
    setRun((n) => n + 1);
  };
  const play = () => {
    setDone(new Set());
    setRun((n) => n + 1);
    setTouched(true);
    setShowSteps(false);
    setPlaying(true);
  };
  // A real tap inside the phone takes over from the demo.
  const onPhonePointer = (e: React.PointerEvent) => {
    if (!e.isTrusted) return;
    setTouched(true);
    if (playing) stop();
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

  const sandboxEl = <Sandbox key={run} ref={sandbox} onTask={mark} caption={caption} />;

  return (
    <div className="min-h-dvh bg-paper">
      {/* Phone: slim banner above a full-screen app */}
      {desktop === false && (
        <div>
          <div className="bg-ink px-4 py-2.5 text-white">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[14px]">
                <strong className="font-[family-name:var(--nf-display)] uppercase tracking-[0.12em] text-gold">Demo</strong>{" "}
                Sample data. Tap around!
              </p>
              <div className="flex shrink-0 items-center gap-3">
                {playing ? (
                  <button type="button" onClick={stop} className="btn text-[13px] text-white underline underline-offset-4">
                    Stop
                  </button>
                ) : (
                  <button type="button" onClick={play} className="btn bg-gold px-2.5 py-1 text-[13px] text-ink">
                    ▶ Watch
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowSteps((s) => !s)}
                  className="btn text-[13px] text-white underline underline-offset-4"
                >
                  {showSteps ? "Hide" : `${done.size}/${TASKS.length}`}
                </button>
              </div>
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
          <div className="h-[calc(100dvh-46px)]" onPointerDownCapture={onPhonePointer}>
            {sandboxEl}
          </div>
        </div>
      )}

      {/* Laptop: instructions beside a phone */}
      {desktop && (
        <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-16 px-8 pb-10 pt-16">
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
              The phone on the right is the real Big Red Rides app, running on sample rides. Other &ldquo;students&rdquo;
              answer automatically, and nothing you do is saved or sent. Big Red Rides is an independent student project, not
              affiliated with Denison University.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              {playing ? (
                <button
                  type="button"
                  onClick={stop}
                  className="btn flex items-center gap-3 bg-ink px-7 py-4 text-[20px] text-white"
                >
                  ■ Stop the demo
                </button>
              ) : (
                <button
                  type="button"
                  onClick={play}
                  className="btn flex items-center gap-3 bg-gold px-7 py-4 text-[20px] text-ink hover:bg-[#d89d00]"
                >
                  ▶ Watch the 30-second demo
                </button>
              )}
              <span className="font-serif text-[17px] italic">or click around in the phone yourself →</span>
            </div>

            <h2 className="display mt-10 w-fit border-b-[4px] border-ink pb-2 text-[26px] text-ink">
              {playing ? "Watch it do these" : "Try these"}
            </h2>
            <div className="mt-6">{checklist()}</div>

            {allDone && !playing ? (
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

          <div className="relative">
            {/* "This is live" cue until the visitor touches the phone or starts the demo */}
            {!touched && (
              <div className="absolute -top-11 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap">
                <span className="btn flex items-center gap-2 bg-brand px-3 py-1.5 text-[14px] text-white shadow-md">
                  <span aria-hidden className="h-2 w-2 animate-ping rounded-full bg-gold" />
                  Live app · click anything
                </span>
              </div>
            )}
            {!touched && (
              <div aria-hidden className="pointer-events-none absolute -inset-2.5 animate-pulse rounded-[52px] border-4 border-gold" />
            )}
            <div
              onPointerDownCapture={onPhonePointer}
              className="w-[390px] rounded-[44px] bg-[#1d1d1f] p-3 shadow-[0_30px_60px_rgba(0,0,0,0.3)]"
            >
              <div className="relative h-[760px] overflow-hidden rounded-[34px]">
                <div className="absolute left-1/2 top-2 z-40 h-6 w-28 -translate-x-1/2 rounded-full bg-[#1d1d1f]" />
                <div className="h-full pt-9">{sandboxEl}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
