"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Wordmark } from "@/components/Wordmark";
import { PrimaryButton, inputClass, labelClass } from "@/components/ui";
import { friendlyAuthError, isDenisonEmail } from "@/lib/auth";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type Step = "email" | "sent";

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resent, setResent] = useState(false);

  // Sent here by /auth/callback when an email link didn't work.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("error") === "link") {
      setError(
        "That link didn't work. It may have expired, or it was opened in a different browser than the one you requested it from. Send a new one below.",
      );
    }
  }, []);

  async function sendLink(e?: React.FormEvent) {
    e?.preventDefault();
    setError(null);
    const clean = email.trim().toLowerCase();
    if (!isDenisonEmail(clean)) {
      setError("Use your @denison.edu email address.");
      return;
    }
    setBusy(true);
    try {
      if (isSupabaseConfigured) {
        const { error } = await createClient().auth.signInWithOtp({
          email: clean,
          options: {
            shouldCreateUser: true,
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) throw error;
      }
      setResent(step === "sent");
      setEmail(clean);
      setCode("");
      setStep("sent");
    } catch (err) {
      setError(friendlyAuthError((err as Error).message));
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code from your email.");
      return;
    }
    setBusy(true);
    try {
      if (!isSupabaseConfigured) {
        router.replace("/"); // demo mode: any 6 digits work
        return;
      }
      const supabase = createClient();
      const { data, error } = await supabase.auth.verifyOtp({ email, token: code, type: "email" });
      if (error) throw error;

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", data.user!.id)
        .single();
      router.replace(profile?.full_name ? "/" : "/onboarding");
      router.refresh();
    } catch (err) {
      setError(friendlyAuthError((err as Error).message));
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-paper">
      <header className="bg-brand px-6 pb-8 pt-6 text-white">
        <Wordmark size="lg" inverted />
        <h1 className="display mt-8 text-[52px] leading-[0.9]">
          Get off
          <br />
          the Hill.
        </h1>
        <p className="mt-3 font-serif text-[17px] italic text-white/90">
          Carpools, airport runs and Uber splits with other Denison students.
        </p>
      </header>

      <main className="flex flex-1 flex-col px-6 pb-8 pt-7">
        {!isSupabaseConfigured && (
          <p className="mb-6 border-l-4 border-gold bg-white p-3 text-[15px]">
            <strong className="text-ink">Demo mode:</strong> Supabase isn&apos;t connected, so no email is sent. Enter any 6
            digits on the next screen.
          </p>
        )}

        {step === "email" ? (
          <form onSubmit={sendLink} className="space-y-5" noValidate>
            <label className="block">
              <span className={labelClass}>Denison email</span>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="lastname_x1@denison.edu"
                className={inputClass}
              />
            </label>
            <PrimaryButton busy={busy}>Email me a code →</PrimaryButton>
          </form>
        ) : (
          <div className="space-y-5">
            <div>
              <h2 className="display text-[30px] text-brand">Check your email</h2>
              <p className="mt-2">
                {resent ? "We sent a new code" : "We sent a 6-digit code"} to <strong className="text-ink">{email}</strong>.
                Type it below to sign in.
              </p>
              <p className="mt-2 font-serif text-[15px] italic">
                It comes from Big Red Rides (ridesbigred@gmail.com) and may take a minute. Check spam too. Codes
                expire after 15 minutes.
              </p>
            </div>

            <form onSubmit={verifyCode} className="space-y-4" noValidate>
              <label className="block">
                <span className={labelClass}>6-digit code</span>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  autoFocus
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className={`${inputClass} text-center text-[24px] tracking-[0.5em]`}
                />
              </label>
              <PrimaryButton busy={busy}>Sign in →</PrimaryButton>
              <p className="text-[14px]">
                Prefer the link? Tapping &ldquo;sign in&rdquo; in the email also works, but only in this same browser.
              </p>
            </form>

            <div className="flex justify-between text-[15px]">
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setError(null);
                }}
                className="font-semibold text-brand-dark underline underline-offset-2"
              >
                Use a different email
              </button>
              <button
                type="button"
                onClick={() => sendLink()}
                disabled={busy}
                className="font-semibold text-brand-dark underline underline-offset-2"
              >
                Resend email
              </button>
            </div>
          </div>
        )}

        <div aria-live="polite" className="mt-4 min-h-6 text-[15px]">
          {error && <p className="border-l-4 border-brand bg-white p-3 text-brand-dark">{error}</p>}
        </div>

        <p className="mt-auto pt-8 text-center font-serif text-[14px] italic">
          Only current students with an @denison.edu address can join.
        </p>
      </main>
    </div>
  );
}
