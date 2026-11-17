"use client";

import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";

/** Shown if a page crashes, instead of a blank screen. */
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col items-start justify-center bg-paper px-6">
      <Wordmark />
      <p className="display mt-10 text-[64px] leading-none text-brand">Flat tire.</p>
      <p className="mt-3 font-serif text-[18px] italic">Something went wrong on our end. Your rides are safe.</p>
      <div className="mt-8 flex gap-3">
        <button type="button" onClick={reset} className="btn bg-brand px-6 py-3.5 text-[17px] text-white hover:bg-brand-dark">
          Try again
        </button>
        <Link href="/" className="btn border border-[#bbb] bg-white px-6 py-3.5 text-[17px] text-ink">
          Back to rides
        </Link>
      </div>
    </div>
  );
}
