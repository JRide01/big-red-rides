"use client";

import { useState } from "react";

/** Shares a link with the phone's share sheet, or copies it on a laptop. */
export function ShareButton({
  path,
  title,
  text,
  variant = "outline",
  label = "Share",
}: {
  path: string;
  title: string;
  text: string;
  variant?: "outline" | "solid";
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = `${window.location.origin}${path}`;
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Share sheet dismissed, or clipboard blocked: nothing to do.
    }
  }

  const style =
    variant === "solid"
      ? "bg-brand text-white hover:bg-brand-dark"
      : "border border-[#bbb] bg-white text-ink hover:border-brand";

  return (
    <button type="button" onClick={share} className={`btn inline-flex items-center gap-2 px-3.5 py-2 text-[14px] ${style}`}>
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 15V4M12 4 8 8M12 4l4 4M5 12v7h14v-7" />
      </svg>
      <span aria-live="polite">{copied ? "Link copied" : label}</span>
    </button>
  );
}
