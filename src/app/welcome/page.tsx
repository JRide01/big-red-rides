"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { RideCard } from "@/components/feed/RideCard";
import { Wordmark } from "@/components/Wordmark";
import { INTRO_COOKIE } from "@/lib/intro";
import type { Ride } from "@/lib/types";

/*
 * First-visit intro: a few screens to tap or swipe through that explain the
 * app, then on to Create account / Sign in. Finishing or skipping sets a
 * cookie so the middleware sends returning visitors straight to /login.
 */

function markSeen() {
  document.cookie = `${INTRO_COOKIE}=1; max-age=${60 * 60 * 24 * 365}; path=/; samesite=lax`;
}

/** Example rides for the pictures, a few days from now. */
function exampleRides(): { offer: Ride; split: Ride } {
  const at = (days: number, hour: number) => {
    const t = new Date();
    t.setDate(t.getDate() + days);
    t.setHours(hour, 0, 0, 0);
    return t.toISOString();
  };
  const base = {
    origin: "Denison University",
    status: "open" as const,
    created_at: new Date().toISOString(),
    price_per_seat: null,
    est_total_cost: null,
  };
  return {
    offer: {
      ...base,
      id: "w1",
      host_id: "w1",
      kind: "offer",
      category: "break",
      destination: "Cleveland, OH",
      depart_at: at(4, 13),
      flexible_mins: 60,
      seats: 3,
      seats_filled: 1,
      price_per_seat: 15,
      notes: "Heading home for break. Room for bags in the trunk.",
      host: { full_name: "Maya R.", class_year: 2027 },
    },
    split: {
      ...base,
      id: "w2",
      host_id: "w2",
      kind: "split",
      category: "airport",
      destination: "CMH Airport",
      depart_at: at(6, 6),
      flexible_mins: 30,
      seats: 3,
      seats_filled: 2,
      est_total_cost: 64,
      notes: "Flights around 9am. One spot left!",
      host: { full_name: "Jordan T.", class_year: 2026 },
    },
  };
}

type Slide = { eyebrow?: string; title: string; body: string; art: React.ReactNode; dark?: boolean; textFirst?: boolean };

export default function WelcomePage() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [rides, setRides] = useState<ReturnType<typeof exampleRides> | null>(null);
  const touchX = useRef<number | null>(null);

  // Dates depend on the viewer's clock and time zone, so build them in the browser.
  useEffect(() => setRides(exampleRides()), []);

  const nextParam = () => {
    const next = new URLSearchParams(window.location.search).get("next");
    return next && next.startsWith("/") && !next.startsWith("//") ? `next=${encodeURIComponent(next)}` : "";
  };

  function leave(to: "signup" | "signin" | "try") {
    markSeen();
    if (to === "try") return router.push("/try");
    const params = [to === "signup" ? "mode=signup" : "", nextParam()].filter(Boolean).join("&");
    router.replace(`/login${params ? `?${params}` : ""}`);
  }

  const slides: Slide[] = [
    {
      dark: true,
      title: "Get off the Hill.",
      body: "Carpools, airport runs and Uber splits with other Denison students. Free, and made for the Hill.",
      art: (
        <div className="relative mx-auto h-[210px] w-full max-w-[330px]" aria-hidden>
          <div className="absolute inset-x-6 top-0 h-[150px] rotate-[-4deg] rounded-md bg-white/15" />
          <div className="absolute inset-x-3 top-4 h-[150px] rotate-[2deg] rounded-md bg-white/25" />
          <div className="absolute inset-x-0 top-9 rounded-md bg-white p-4 text-left text-text shadow-[0_8px_24px_rgba(0,0,0,0.25)]">
            <p className="font-display text-[13px] font-semibold uppercase tracking-[0.12em] text-brand">Uber split / Airport</p>
            <p className="display mt-1 text-[28px] text-ink">CMH Airport</p>
            <p className="font-serif text-[15px] italic text-text">from Denison University</p>
            <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-[15px]">
              <span><b className="text-ink">1 spot left</b> · ~$16 each</span>
              <span className="btn bg-brand px-3 py-1.5 text-[14px] text-white">Join →</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      eyebrow: "Driving somewhere?",
      title: "Fill your empty seats.",
      body: "Post where you're going and when. Students ask to join, and you choose who comes. Nobody gets in without your OK.",
      art: rides && <RideCard ride={rides.offer} onSelect={() => {}} />,
    },
    {
      eyebrow: "Need a ride?",
      title: "Grab a seat or split an Uber.",
      body: "Find rides leaving campus and request a seat in one tap. Headed to the airport? Start a split and the price per person drops as people join.",
      art: rides && <RideCard ride={rides.split} onSelect={() => {}} />,
    },
    {
      eyebrow: "Made for Denison",
      title: "Only Denison students.",
      body: "Here's what keeps it simple and safe:",
      textFirst: true,
      art: (
        <ul className="space-y-2.5 text-left">
          {[
            ["@", "@denison.edu emails only", "Only Denison addresses can make an account."],
            ["✉", "A group chat for every ride", "Sort out pickup spots and timing in one place."],
            ["!", "Report anything, anytime", "Every ride has a report button that goes straight to us."],
          ].map(([icon, title, sub]) => (
            <li key={title} className="flex items-start gap-3 rounded-lg bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.04]">
              <span className="display flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-[18px] text-white">
                {icon}
              </span>
              <span>
                <b className="block text-[16px] text-ink">{title}</b>
                <span className="text-[14px] leading-snug">{sub}</span>
              </span>
            </li>
          ))}
        </ul>
      ),
    },
  ];

  const last = slides.length - 1;
  const go = (i: number) => setIndex(Math.max(0, Math.min(last, i)));
  const dark = slides[index].dark;

  // Arrow keys on a laptop.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setIndex((i) => Math.min(last, i + 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [last]);

  return (
    <div
      className={`min-h-dvh transition-colors duration-300 ${dark ? "bg-brand text-white" : "bg-paper text-text"}`}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current == null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      {/* Phones: one column. Laptops: text on the left, picture on the right, centered on the screen. */}
      <div className="relative mx-auto flex h-dvh max-w-md flex-col overflow-hidden md:max-w-6xl md:justify-center md:px-10">
      <header className="flex items-center justify-between px-6 pt-5 md:absolute md:inset-x-10 md:top-0 md:px-4 md:pt-8">
        <Wordmark inverted={dark} />
        {index < last && (
          <button
            type="button"
            onClick={() => go(last)}
            className={`btn px-2 py-1 text-[15px] ${dark ? "text-white/85 hover:text-white" : "text-text hover:text-ink"}`}
          >
            Skip
          </button>
        )}
      </header>

      {/* Slides sit side by side; the track slides left as you go. */}
      <div className="relative flex-1 overflow-hidden md:h-[480px] md:flex-none">
        <div
          className="flex h-full transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((s, i) => (
            <section
              key={s.title}
              aria-hidden={i !== index}
              inert={i !== index}
              className="flex h-full w-full shrink-0 flex-col overflow-y-auto px-6 pb-4 pt-6 md:flex-row md:items-center md:gap-20 md:overflow-visible md:px-4 md:py-0"
            >
              <div
                className={`pointer-events-none md:order-last md:mt-0 md:flex md:flex-1 md:items-center md:justify-center ${s.textFirst ? "order-last mt-4" : "flex min-h-[230px] flex-1 items-center justify-center"}`}
              >
                <div className="w-full md:max-w-[440px]">{s.art}</div>
              </div>
              <div className={`md:w-[460px] md:shrink-0 md:pt-0 ${s.textFirst ? "" : "pt-6"}`}>
                {s.eyebrow && (
                  <p className="font-display text-[15px] font-semibold uppercase tracking-[0.14em] text-brand">{s.eyebrow}</p>
                )}
                <h1 className={`display mt-1 leading-[0.92] ${s.dark ? "text-[54px] text-white md:text-[96px]" : "text-[42px] text-ink md:text-[64px]"}`}>
                  {s.title}
                </h1>
                <p className={`mt-3 text-[17px] leading-snug md:mt-5 md:text-[20px] ${s.dark ? "font-serif italic text-white/90" : ""}`}>{s.body}</p>
              </div>
            </section>
          ))}
        </div>
      </div>

      <footer className="px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 md:w-[492px] md:px-4 md:pb-0 md:pt-8">
        <div className="mb-4 flex justify-center gap-2 md:justify-start" role="tablist" aria-label="Intro screens">
          {slides.map((s, i) => (
            <button
              key={s.title}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Screen ${i + 1} of ${slides.length}`}
              onClick={() => go(i)}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === index ? `w-7 ${dark ? "bg-white" : "bg-brand"}` : `w-2 ${dark ? "bg-white/40" : "bg-[#c9c2bd]"}`
              }`}
            />
          ))}
        </div>

        {index < last ? (
          <button
            type="button"
            onClick={() => go(index + 1)}
            className={`btn w-full py-3.5 text-[18px] ${dark ? "bg-white text-brand hover:bg-white/90" : "bg-brand text-white hover:bg-brand-dark"}`}
          >
            {index === 0 ? "See how it works →" : "Next →"}
          </button>
        ) : (
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => leave("signup")}
              className="btn w-full bg-brand py-3.5 text-[18px] text-white hover:bg-brand-dark"
            >
              Create an account →
            </button>
            <button
              type="button"
              onClick={() => leave("signin")}
              className="btn w-full border-2 border-ink bg-white py-3 text-[17px] text-ink hover:bg-[#f7f5f3]"
            >
              I already have an account
            </button>
            <button
              type="button"
              onClick={() => leave("try")}
              className="btn w-full py-2 text-[15px] text-brand-dark underline-offset-4 hover:underline"
            >
              Just looking? Test it out first
            </button>
          </div>
        )}
        <p className={`mt-3 text-center text-[12px] leading-snug md:text-left ${dark ? "text-white/70" : "text-[#777]"}`}>
          Independent student project, not affiliated with Denison University.{" "}
          <Link href="/terms" className="underline">Terms</Link> · <Link href="/privacy" className="underline">Privacy</Link>
        </p>
      </footer>
      </div>
    </div>
  );
}
