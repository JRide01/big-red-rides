"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppPage } from "@/components/BottomNav";
import { InstallHelp } from "@/components/InstallHelp";
import { inputClass, labelClass } from "@/components/ui";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

const now = new Date();
const seniorYear = now.getFullYear() + (now.getMonth() >= 5 ? 1 : 0);
const CLASS_YEARS = Array.from({ length: 4 }, (_, i) => seniorYear + i);

type Status = { tone: "ok" | "error"; text: string } | null;

export default function ProfilePage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [classYear, setClassYear] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileStatus, setProfileStatus] = useState<Status>(null);

  const [password, setPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState<Status>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return setLoaded(true);
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      const user = data.user;
      if (!user) return router.replace("/login");
      setUserId(user.id);
      setEmail(user.email ?? "");
      const { data: p } = await supabase.from("profiles").select("full_name, class_year").eq("id", user.id).single();
      setName(p?.full_name ?? "");
      setClassYear(p?.class_year ?? null);
      setLoaded(true);
    });
  }, [router]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileStatus(null);
    const fullName = name.trim().replace(/\s+/g, " ");
    if (fullName.length < 2) return setProfileStatus({ tone: "error", text: "Enter your name." });
    if (!userId) return;
    setSavingProfile(true);
    const { error } = await createClient()
      .from("profiles")
      .update({ full_name: fullName, class_year: classYear })
      .eq("id", userId);
    setSavingProfile(false);
    setProfileStatus(error ? { tone: "error", text: error.message } : { tone: "ok", text: "Saved." });
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordStatus(null);
    if (password.length < 8) return setPasswordStatus({ tone: "error", text: "Use at least 8 characters." });
    setSavingPassword(true);
    const { error } = await createClient().auth.updateUser({ password });
    setSavingPassword(false);
    if (error) return setPasswordStatus({ tone: "error", text: error.message });
    setPassword("");
    setPasswordStatus({ tone: "ok", text: "Password saved. Use it next time you sign in." });
  }

  async function signOut() {
    await createClient().auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <AppPage>
      <div className="px-5 pt-5">
        <h1 className="display text-[44px] text-brand">Profile</h1>
        <p className="mt-1 font-serif italic">This is what other students see on your rides.</p>

        {!isSupabaseConfigured && (
          <p className="mt-6 border-l-4 border-gold bg-white p-3">Demo mode: profiles need Supabase connected.</p>
        )}
        {!loaded && isSupabaseConfigured && <div className="mt-6 h-40 animate-pulse rounded-md bg-[#e4dfdb]" />}

        {loaded && isSupabaseConfigured && (
          <div className="mt-6 space-y-10">
            <form onSubmit={saveProfile} className="space-y-5" noValidate>
              <div>
                <span className={labelClass}>Denison email</span>
                <p className="mt-1.5 text-[17px] text-ink">{email}</p>
              </div>
              <label className="block">
                <span className={labelClass}>Name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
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
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="btn bg-brand px-5 py-3 text-[16px] text-white hover:bg-brand-dark disabled:opacity-60"
                >
                  {savingProfile ? "Saving…" : "Save profile"}
                </button>
                <StatusText status={profileStatus} />
              </div>
            </form>

            <form onSubmit={savePassword} className="space-y-3 border-t border-line pt-6" noValidate>
              <h2 className="display text-[24px] text-ink">Password</h2>
              <p className="text-[15px]">Set a new password for signing in. At least 8 characters.</p>
              <input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="New password"
                aria-label="New password"
                className={inputClass}
              />
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="btn border border-[#bbb] bg-white px-5 py-3 text-[16px] text-ink hover:border-brand disabled:opacity-60"
                >
                  {savingPassword ? "Saving…" : "Save password"}
                </button>
                <StatusText status={passwordStatus} />
              </div>
            </form>

            <InstallHelp />

            <div className="border-t border-line pt-6">
              <button
                type="button"
                onClick={signOut}
                className="btn w-full border border-brand bg-white py-3 text-[16px] text-brand hover:bg-brand hover:text-white"
              >
                Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    </AppPage>
  );
}

function StatusText({ status }: { status: Status }) {
  if (!status) return null;
  return (
    <span role="status" className={`text-[15px] ${status.tone === "ok" ? "text-slate" : "text-brand-dark"}`}>
      {status.text}
    </span>
  );
}
