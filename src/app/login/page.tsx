"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Wordmark } from "@/components/Wordmark";
import { PrimaryButton, inputClass, labelClass } from "@/components/ui";
import { friendlyAuthError, isDenisonEmail } from "@/lib/auth";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

/*
 * Prototype sign-in: Denison email + password.
 * In production this screen would be replaced by Denison's own single sign-on
 * (the Duo login students already use), via Supabase's SAML SSO. See PLAN.md.
 */
type Mode = "signin" | "signup";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function goAfterSignIn(userId: string) {
    const { data: profile } = await createClient()
      .from("profiles")
      .select("full_name")
      .eq("id", userId)
      .single();
    router.replace(profile?.full_name ? "/" : "/onboarding");
    router.refresh();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const clean = email.trim().toLowerCase();
    if (!isDenisonEmail(clean)) return setError("Use your @denison.edu email address.");
    if (password.length < 8) return setError("Passwords need at least 8 characters.");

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
        const { data, error } = await supabase.auth.signUp({ email: clean, password });
        if (error) throw error;
        if (data.session && data.user) {
          await goAfterSignIn(data.user.id);
        } else {
          // Supabase's "Confirm email" setting is on: they must click a link first.
          setNotice(`Almost done: we emailed ${clean} a link to confirm your account. Click it, then sign in here.`);
          setMode("signin");
          setBusy(false);
        }
      }
    } catch (err) {
      setError(friendlyAuthError((err as Error).message));
      setBusy(false);
    }
  }

  const isSignup = mode === "signup";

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

      <main className="flex flex-1 flex-col px-6 pb-8 pt-6">
        {!isSupabaseConfigured && (
          <p className="mb-6 border-l-4 border-gold bg-white p-3 text-[15px]">
            <strong className="text-ink">Demo mode:</strong> Supabase isn&apos;t connected. Any Denison email and
            8+ character password works.
          </p>
        )}

        <div role="tablist" className="mb-6 grid grid-cols-2 border-b border-line">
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

        <form onSubmit={submit} className="space-y-5" noValidate>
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
          </label>
          <label className="block">
            <span className={labelClass}>{isSignup ? "Choose a password" : "Password"}</span>
            <input
              type="password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isSignup ? "At least 8 characters" : ""}
              className={inputClass}
            />
          </label>
          <PrimaryButton busy={busy} busyText={isSignup ? "Creating…" : "Signing in…"}>
            {isSignup ? "Create account →" : "Sign in →"}
          </PrimaryButton>
        </form>

        <div aria-live="polite" className="mt-4 min-h-6 text-[15px]">
          {error && <p className="border-l-4 border-brand bg-white p-3 text-brand-dark">{error}</p>}
          {!error && notice && <p className="border-l-4 border-gold bg-white p-3">{notice}</p>}
        </div>

        <div className="mt-auto pt-8 text-center">
          <div className="border-t border-line pt-6">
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
          <p className="mt-3 font-serif text-[14px] italic">
            Only current students with an @denison.edu address can join.
          </p>
        </div>
      </main>
    </div>
  );
}
