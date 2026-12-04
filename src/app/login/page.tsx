"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { TERMS_VERSION } from "@/components/LegalPage";
import { Wordmark } from "@/components/Wordmark";
import { PrimaryButton, inputClass, labelClass } from "@/components/ui";
import { CLASS_YEARS, friendlyAuthError, isDenisonEmail } from "@/lib/auth";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

/*
 * Sign in, or create an account with full name, class year and the terms.
 * Big Red Rides accounts are separate from Denison accounts (see /terms).
 */
type Mode = "signin" | "signup";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [classYear, setClassYear] = useState<number | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [unconfirmed, setUnconfirmed] = useState(false);
  // Set after sign-up (or a resend): shows the "Check your email" screen instead of the form.
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  // Countdown so people can't hammer "Resend" (Supabase limits it anyway).
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const isSignup = mode === "signup";

  // Coming back from an email link that didn't work (expired or already used).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "signup") setMode("signup");
    // Local preview of the "Check your email" screen (npm run dev only).
    if (process.env.NODE_ENV === "development" && params.get("preview") === "check-email") setSentTo("example_s1@denison.edu");
    const err = params.get("error");
    if (err === "link") setError("That email link has expired or was already used. Sign in below, or request a new one.");
  }, []);

  async function resendConfirmation() {
    const clean = sentTo ?? email.trim().toLowerCase();
    setBusy(true);
    const { error } = await createClient().auth.resend({
      type: "signup",
      email: clean,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setBusy(false);
    if (error) return setError(friendlyAuthError(error.message));
    setUnconfirmed(false);
    setError(null);
    setNotice(sentTo ? "Sent again. Give it a minute and check Spam too." : null);
    setSentTo(clean);
    setCooldown(60);
  }

  async function forgotPassword() {
    setError(null);
    setNotice(null);
    const clean = email.trim().toLowerCase();
    if (!isDenisonEmail(clean)) return setError("Type your @denison.edu email above, then tap \"Forgot password?\" again.");
    if (!isSupabaseConfigured) return setNotice("Demo mode: no email is sent.");
    setBusy(true);
    const { error } = await createClient().auth.resetPasswordForEmail(clean, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (error) return setError(friendlyAuthError(error.message));
    setNotice(`If ${clean} has an account, we just emailed it a link to set a new password. Check spam too.`);
  }

  function nextPath() {
    const next = new URLSearchParams(window.location.search).get("next");
    return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
  }

  async function goAfterSignIn(userId: string) {
    const { data: profile } = await createClient().from("profiles").select("full_name").eq("id", userId).single();
    const dest = nextPath();
    router.replace(profile?.full_name ? dest : `/onboarding${dest === "/" ? "" : `?next=${encodeURIComponent(dest)}`}`);
    router.refresh();
  }

  function validate(clean: string): string | null {
    if (isSignup) {
      const fullName = name.trim().replace(/\s+/g, " ");
      if (fullName.length < 3 || !fullName.includes(" ")) return "Enter your first and last name.";
      if (!classYear) return "Pick your class year.";
    }
    if (!isDenisonEmail(clean)) return "Use your @denison.edu email address.";
    if (password.length < 8) return "Passwords need at least 8 characters.";
    if (isSignup && !agreed) return "Please confirm you're 18+ and agree to the Terms and Privacy Policy.";
    return null;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const clean = email.trim().toLowerCase();
    const problem = validate(clean);
    if (problem) return setError(problem);

    setBusy(true);
    try {
      if (!isSupabaseConfigured) {
        router.replace("/"); // demo mode
        return;
      }
      const supabase = createClient();
      if (mode === "signin") {
        const { data, error } = await supabase.auth.signInWithPassword({ email: clean, password });
        if (error) throw error;
        await goAfterSignIn(data.user.id);
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: clean,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            // Saved on the account; the database copies it into the profile.
            data: {
              full_name: name.trim().replace(/\s+/g, " "),
              class_year: classYear,
              terms_version: TERMS_VERSION,
            },
          },
        });
        if (error) throw error;
        if (data.session && data.user) {
          // Signed straight in: land on the feed with a short welcome.
          const dest = nextPath();
          router.replace(dest === "/" ? "/?welcome=1" : dest);
          router.refresh();
        } else {
          // Supabase's "Confirm email" setting is on: show the "Check your email" screen.
          setSentTo(clean);
          setCooldown(60);
          setNotice(null);
          setPassword("");
          setBusy(false);
        }
      }
    } catch (err) {
      const message = (err as Error).message;
      // Signed up but never got (or clicked) the confirmation email: offer to send it again.
      setUnconfirmed(/email not confirmed/i.test(message));
      setError(friendlyAuthError(message));
      setBusy(false);
    }
  }

  return (
    // Phones: red header above the form. Laptops: red panel on the left, form on the right.
    <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-paper md:grid md:max-w-none md:grid-cols-[minmax(0,1fr)_minmax(460px,600px)]">
      <header className="bg-brand px-6 pb-6 pt-5 text-white md:sticky md:top-0 md:flex md:h-dvh md:flex-col md:px-14 md:pb-12 md:pt-10">
        <div className="flex items-center justify-between">
          <Wordmark inverted />
          <Link href="/welcome" className="btn text-[15px] text-white/85 underline-offset-4 hover:text-white hover:underline">
            How it works
          </Link>
        </div>
        <div className="md:my-auto md:max-w-xl">
          <h1 key={sentTo ? "sent" : mode} className="display rise mt-7 text-[44px] leading-[0.92] md:text-[88px]">
            {sentTo ? "Check your email." : isSignup ? "Create your account." : "Welcome back."}
          </h1>
          <p className="mt-2 font-serif text-[17px] italic text-white/90 md:mt-5 md:text-[22px]">
            {sentTo
              ? "One last step: confirm your Denison email."
              : isSignup
                ? "Takes about a minute. Denison students only."
                : "Sign in to find or offer a ride."}
          </p>
          <ul className="mt-10 hidden space-y-4 text-[18px] md:block">
            {[
              ["Carpools", "Post your empty seats and choose who comes."],
              ["Airport runs", "Find someone headed to CMH at the same time."],
              ["Uber splits", "Fill the car and everyone pays their share."],
            ].map(([t, d]) => (
              <li key={t} className="flex gap-4 border-t border-white/25 pt-4">
                <b className="display w-40 shrink-0 text-[24px] leading-none">{t}</b>
                <span className="text-white/90">{d}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="hidden text-[13px] text-white/70 md:block">
          Independent student project, not affiliated with Denison University.
        </p>
      </header>

      <main className="flex flex-1 flex-col px-6 pb-6 pt-5 md:mx-auto md:w-full md:max-w-[440px] md:justify-center md:py-12">
        {!isSupabaseConfigured && (
          <p className="mb-6 border-l-4 border-gold bg-white p-3 text-[15px]">
            <strong className="text-ink">Demo mode:</strong> Supabase isn&apos;t connected. Any Denison email and 8+
            character password works.
          </p>
        )}

        {sentTo ? (
          <section aria-live="polite" className="rise">
            <div className="flex items-center gap-3">
              <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
              </span>
              <p className="text-[15px] leading-snug">
                We sent a confirmation link to
                <b className="mt-0.5 block break-all text-[18px] text-ink">{sentTo}</b>
              </p>
            </div>

            <p className="mt-5 border-l-4 border-brand bg-white p-3 text-[15px] leading-snug">
              <b className="text-ink">Your account isn&apos;t active yet.</b> You don&apos;t need to sign in again. Just tap the
              link in the email.
            </p>

            <ol className="mt-5 space-y-3 text-[16px]">
              {[
                <>Open your <b className="text-ink">Denison email</b>.</>,
                <>Find <b className="text-ink">&ldquo;Confirm your Big Red Rides account&rdquo;</b> from Big Red Rides.</>,
                <>Tap <b className="text-ink">Confirm my account</b>. You&apos;ll be signed in automatically, on any device.</>,
              ].map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="display flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-brand text-[15px] text-brand">
                    {i + 1}
                  </span>
                  <span className="pt-0.5 leading-snug">{step}</span>
                </li>
              ))}
            </ol>

            <div className="mt-5 rounded-[3px] border border-gold bg-[#fff8e1] p-3 text-[15px] leading-snug">
              <b className="text-ink">Don&apos;t see it?</b> It can take a minute or two. Check your <b className="text-ink">Spam</b>{" "}
              folder, or search your email for &ldquo;Big Red Rides&rdquo;. If it&apos;s in Spam, mark it{" "}
              <b className="text-ink">Not spam</b> so ride updates reach you too.
            </div>

            <a
              href="https://mail.google.com/"
              target="_blank"
              rel="noreferrer"
              className="btn mt-5 flex w-full items-center justify-center bg-brand py-3.5 text-[18px] text-white hover:bg-brand-dark"
            >
              Open my email →
            </a>
            <button
              type="button"
              onClick={resendConfirmation}
              disabled={busy || cooldown > 0}
              className="btn mt-2.5 w-full border-2 border-ink bg-white py-3 text-[16px] text-ink hover:bg-[#f7f5f3] disabled:border-[#bbb] disabled:text-[#888]"
            >
              {cooldown > 0 ? `Resend email in ${cooldown}s` : busy ? "Sending…" : "Resend the email"}
            </button>
            {(notice || error) && (
              <p className={`mt-3 border-l-4 bg-white p-3 text-[15px] ${error ? "border-brand text-brand-dark" : "border-gold"}`}>
                {error ?? notice}
              </p>
            )}
            <div className="mt-4 flex justify-between gap-3 text-[15px]">
              <button
                type="button"
                onClick={() => {
                  setSentTo(null);
                  setMode("signup");
                  setNotice(null);
                  setError(null);
                }}
                className="text-brand-dark underline underline-offset-4"
              >
                Wrong email? Start over
              </button>
              <button
                type="button"
                onClick={() => {
                  setSentTo(null);
                  setMode("signin");
                  setNotice(null);
                  setError(null);
                }}
                className="text-brand-dark underline underline-offset-4"
              >
                Already confirmed? Sign in
              </button>
            </div>
          </section>
        ) : (
        <>
        <div role="tablist" className="mb-5 grid grid-cols-2 border-b border-line">
          {(["signin", "signup"] as const).map((m) => (
            <button
              key={m}
              role="tab"
              type="button"
              aria-selected={mode === m}
              onClick={() => {
                setMode(m);
                setError(null);
              }}
              className={`btn -mb-px border-b-[3px] py-2.5 text-[16px] ${
                mode === m ? "border-brand text-brand" : "border-transparent text-text"
              }`}
            >
              {m === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-4" noValidate>
          {isSignup && (
            <>
              <label className="block">
                <span className={labelClass}>Full name</span>
                <input
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="First and last name"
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
                      className={`btn border py-2.5 text-[18px] ${
                        classYear === y ? "border-brand bg-brand text-white" : "border-[#bbb] bg-white text-ink"
                      }`}
                    >
                      &apos;{String(y).slice(2)}
                    </button>
                  ))}
                </div>
              </fieldset>
            </>
          )}

          <label className="block">
            <span className={labelClass}>Denison email</span>
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="lastname_x1@denison.edu"
              className={inputClass}
            />
            {isSignup && email.trim() !== "" && (
              <span className={`mt-1.5 block text-[14px] ${isDenisonEmail(email.trim().toLowerCase()) ? "text-[#2e7d32]" : "text-[#777]"}`}>
                {isDenisonEmail(email.trim().toLowerCase()) ? "✓ Denison email" : "Needs to end in @denison.edu"}
              </span>
            )}
          </label>

          <div>
            <label className="block">
              <span className={labelClass}>{isSignup ? "Create a password" : "Password"}</span>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSignup ? "At least 8 characters" : ""}
                  className={`${inputClass} pr-20`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="btn absolute right-2 top-1/2 mt-[3px] -translate-y-1/2 px-2 py-1 text-[13px] text-[#777]"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </label>
            {isSignup && password !== "" && (
              <div className="mt-2 flex items-center gap-2" aria-live="polite">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#ddd]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${password.length >= 12 ? "bg-[#2e7d32]" : password.length >= 8 ? "bg-gold" : "bg-brand"}`}
                    style={{ width: `${Math.min(100, (password.length / 12) * 100)}%` }}
                  />
                </div>
                <span className="w-[92px] text-right text-[13px]">
                  {password.length >= 12 ? "Strong" : password.length >= 8 ? "Good" : `${8 - password.length} more`}
                </span>
              </div>
            )}
            <p className="mt-1.5 flex gap-2 text-[14px] leading-snug">
              <span aria-hidden className="text-brand">●</span>
              <span>
                This is <strong className="text-ink">not</strong> your Denison login.{" "}
                {isSignup ? "Pick a new password, not your Denison one." : "Use the password you made for Big Red Rides."}
              </span>
            </p>
            {!isSignup && (
              <button
                type="button"
                onClick={forgotPassword}
                disabled={busy}
                className="mt-2 text-[15px] font-semibold text-brand-dark underline underline-offset-4"
              >
                Forgot password?
              </button>
            )}
          </div>

          {isSignup && (
            <label className="flex cursor-pointer items-start gap-3 rounded-[3px] border border-[#bbb] bg-white p-3 text-[15px] leading-snug">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--brand)]"
              />
              <span>
                I&apos;m 18 or older, and I agree to the{" "}
                <Link href="/terms" target="_blank" className="font-semibold text-brand-dark underline">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="/privacy" target="_blank" className="font-semibold text-brand-dark underline">
                  Privacy Policy
                </Link>
                . I understand rides are arranged between students at their own risk.
              </span>
            </label>
          )}

          <PrimaryButton busy={busy} busyText={isSignup ? "Creating…" : "Signing in…"}>
            {isSignup ? "Create account →" : "Sign in →"}
          </PrimaryButton>
        </form>

        <div aria-live="polite" className="mt-4 min-h-6 text-[15px]">
          {error && (
            <div className="border-l-4 border-brand bg-white p-3 text-brand-dark">
              <p>{error}</p>
              {unconfirmed && (
                <button
                  type="button"
                  onClick={resendConfirmation}
                  disabled={busy}
                  className="btn mt-2 bg-brand px-3 py-2 text-[14px] text-white hover:bg-brand-dark disabled:opacity-60"
                >
                  Resend confirmation email
                </button>
              )}
            </div>
          )}
          {!error && notice && <p className="border-l-4 border-gold bg-white p-3">{notice}</p>}
        </div>
        </>
        )}

        <div className="mt-auto pt-5 text-center md:mt-8">
          {!sentTo && (
            <>
              <div className="border-t border-line pt-4">
                <p className="text-[15px]">Just looking?</p>
                <Link
                  href="/try"
                  className="btn mt-2 flex items-center justify-center gap-2 bg-gold py-3.5 text-[18px] text-ink hover:bg-[#d89d00]"
                >
                  Test it out, no account needed →
                </Link>
              </div>
              <Link href="/about" className="btn mt-4 inline-block text-[15px] text-brand-dark underline-offset-4 hover:underline">
                How it works →
              </Link>
            </>
          )}
          <p className="mt-3 text-[13px] leading-snug text-[#666]">
            Big Red Rides is an independent student project, not affiliated with or endorsed by Denison University.{" "}
            <Link href="/terms" className="underline">Terms</Link> · <Link href="/privacy" className="underline">Privacy</Link> ·{" "}
            <Link href="/safety" className="underline">Safety</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
