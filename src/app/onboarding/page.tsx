"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Wordmark } from "@/components/Wordmark";
import { PrimaryButton, inputClass, labelClass } from "@/components/ui";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

// Seniors graduate in May, so from June on the senior class is next year's.
const now = new Date();
const seniorYear = now.getFullYear() + (now.getMonth() >= 5 ? 1 : 0);
const CLASS_YEARS = Array.from({ length: 4 }, (_, i) => seniorYear + i);

export default function OnboardingPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [classYear, setClassYear] = useState<number | "">("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const fullName = name.trim().replace(/\s+/g, " ");
    if (fullName.length < 2) return setError("Enter your name so riders know who you are.");
    if (!classYear) return setError("Pick your class year.");

    setBusy(true);
    try {
      if (isSupabaseConfigured) {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return router.replace("/login");
        const { error } = await supabase
          .from("profiles")
          .update({ full_name: fullName, class_year: classYear })
          .eq("id", user.id);
        if (error) throw error;
      }
      const next = new URLSearchParams(window.location.search).get("next");
      router.replace(next && next.startsWith("/") && !next.startsWith("//") ? next : "/");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-paper px-6 pb-8 pt-6 md:justify-center md:py-16">
      <Wordmark />
      <h1 className="display mt-10 text-[46px] text-brand">Welcome aboard</h1>
      <p className="mt-2 font-serif italic">One quick step. This is what other students see on your rides.</p>

      <form onSubmit={save} className="mt-8 space-y-6" noValidate>
        <label className="block">
          <span className={labelClass}>Your name</span>
          <input
            autoFocus
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="First name and last initial is fine"
            maxLength={60}
            className={inputClass}
          />
        </label>

        <fieldset>
          <legend className={labelClass}>Class year</legend>
          <div className="mt-1.5 grid grid-cols-4 gap-2">
            {CLASS_YEARS.map((y) => (
              <button
                key={y}
                type="button"
                aria-pressed={classYear === y}
                onClick={() => setClassYear(y)}
                className={`btn border py-3 text-[20px] ${
                  classYear === y ? "border-brand bg-brand text-white" : "border-[#bbb] bg-white text-ink"
                }`}
              >
                &apos;{String(y).slice(2)}
              </button>
            ))}
          </div>
        </fieldset>

        <PrimaryButton busy={busy} busyText="Saving…">
          Find rides →
        </PrimaryButton>
        <p className="text-center text-[14px]">
          By continuing you confirm you&apos;re 18 or older and agree to the{" "}
          <Link href="/terms" className="font-semibold text-brand-dark underline">
            Terms of Service
          </Link>
          ,{" "}
          <Link href="/privacy" className="font-semibold text-brand-dark underline">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/safety" className="font-semibold text-brand-dark underline">
            safety guidelines
          </Link>
          .
        </p>
      </form>

      <div aria-live="polite" className="mt-4 min-h-6 text-[15px]">
        {error && <p className="border-l-4 border-brand bg-white p-3 text-brand-dark">{error}</p>}
      </div>
    </div>
  );
}
