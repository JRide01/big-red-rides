"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Wordmark } from "@/components/Wordmark";
import { PrimaryButton, inputClass, labelClass } from "@/components/ui";
import { friendlyAuthError } from "@/lib/auth";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

/**
 * Reached from the "reset your password" email. The link already signed the
 * student in (see /auth/confirm), so all that's left is picking a new password.
 */
export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setError("Passwords need at least 8 characters.");
    setBusy(true);
    if (isSupabaseConfigured) {
      const { error } = await createClient().auth.updateUser({ password });
      if (error) {
        setBusy(false);
        return setError(friendlyAuthError(error.message));
      }
    }
    router.replace("/");
    router.refresh();
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-paper px-6 pb-8 pt-6 md:justify-center md:py-16">
      <Wordmark />
      <h1 className="display mt-10 text-[46px] text-brand">New password</h1>
      <p className="mt-2 font-serif italic">You&apos;re signed in. Pick a new password for next time.</p>

      <form onSubmit={save} className="mt-8 space-y-4" noValidate>
        <label className="block">
          <span className={labelClass}>New password</span>
          <div className="relative">
            <input
              type={show ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className={`${inputClass} pr-20`}
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="btn absolute right-2 top-1/2 mt-[3px] -translate-y-1/2 px-2 py-1 text-[13px] text-[#777]"
            >
              {show ? "Hide" : "Show"}
            </button>
          </div>
        </label>
        <p className="flex gap-2 text-[14px] leading-snug">
          <span aria-hidden className="text-brand">●</span>
          <span>
            Don&apos;t reuse your Denison password. Big Red Rides is a separate site.
          </span>
        </p>
        <PrimaryButton busy={busy} busyText="Saving…">Save and continue →</PrimaryButton>
      </form>

      <div aria-live="polite" className="mt-4 text-[15px]">
        {error && <p className="border-l-4 border-brand bg-white p-3 text-brand-dark">{error}</p>}
      </div>
    </div>
  );
}
