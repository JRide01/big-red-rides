"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAttention } from "@/lib/attention";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { Wordmark } from "./Wordmark";

/** Simple line icons (24×24, currentColor) so the nav needs no icon library. */
const icons = {
  rides: (
    <path d="M5 17h14M6 17l1.5-6h9L18 17M8 11l1-3h6l1 3M7 20a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm10 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
  ),
  mine: <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />,
  chats: <path d="M4 5h16v11H9l-5 4V5Z" />,
  profile: (
    <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0" />
  ),
};

function Icon({ d }: { d: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {d}
    </svg>
  );
}

const TABS = [
  { href: "/", label: "Rides", icon: icons.rides, match: (p: string) => p === "/" || p.startsWith("/rides") },
  { href: "/my-rides", label: "My Rides", icon: icons.mine, match: (p: string) => p.startsWith("/my-rides") },
  null, // the Post button sits in the middle
  { href: "/chats", label: "Chats", icon: icons.chats, match: (p: string) => p.startsWith("/chats") },
  { href: "/profile", label: "Profile", icon: icons.profile, match: (p: string) => p.startsWith("/profile") },
];

/** Small red count on a tab (e.g. join requests waiting on My Rides). */
function Badge({ count, className = "" }: { count: number; className?: string }) {
  if (count <= 0) return null;
  return (
    <span
      aria-label={`${count} waiting`}
      className={`flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand px-1 text-[11px] font-bold leading-none text-white ${className}`}
    >
      {count > 9 ? "9+" : count}
    </span>
  );
}

/** Join requests waiting on rides you host, shown on the My Rides tab. */
function usePendingCount() {
  const path = usePathname();
  const { pending } = useAttention(path);
  return isSupabaseConfigured ? pending : 0;
}

/** App-style tab bar fixed to the bottom of the screen on every main page. */
export function BottomNav() {
  const path = usePathname();
  const pending = usePendingCount();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 border-t md:hidden border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5 items-end">
        {TABS.map((tab, i) =>
          tab ? (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={tab.match(path) ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 pb-2 pt-2.5 ${
                  tab.match(path) ? "text-brand" : "text-[#777] hover:text-ink"
                }`}
              >
                <span className="relative">
                  <Icon d={tab.icon} />
                  {tab.href === "/my-rides" && <Badge count={pending} className="absolute -right-2.5 -top-1.5" />}
                </span>
                <span className="font-[family-name:var(--nf-display)] text-[12px] font-semibold uppercase tracking-[0.08em]">
                  {tab.label}
                </span>
              </Link>
            </li>
          ) : (
            <li key={`post-${i}`} className="flex justify-center">
              <Link
                href="/post"
                aria-label="Post a ride"
                aria-current={path.startsWith("/post") ? "page" : undefined}
                className="-mt-5 mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-brand text-white shadow-[0_4px_12px_rgba(200,16,46,0.4)] hover:bg-brand-dark"
              >
                <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </Link>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}

/** Laptop/desktop header: logo, the same tabs as text links, and a Post button. Hidden on phones. */
export function TopNav() {
  const path = usePathname();
  const pending = usePendingCount();
  return (
    <header className="sticky top-0 z-30 hidden h-16 border-b border-line bg-white/95 backdrop-blur md:block">
      <nav aria-label="Main" className="mx-auto flex h-full max-w-6xl items-center gap-8 px-8">
        <Link href="/" aria-label="Big Red Rides home">
          <Wordmark />
        </Link>
        <ul className="flex h-full items-stretch gap-1">
          {TABS.filter((t) => t !== null).map((tab) => (
            <li key={tab.href} className="flex">
              <Link
                href={tab.href}
                aria-current={tab.match(path) ? "page" : undefined}
                className={`flex items-center gap-2 border-b-[3px] px-3 pt-[3px] font-[family-name:var(--nf-display)] text-[15px] font-semibold uppercase tracking-[0.08em] ${
                  tab.match(path) ? "border-brand text-brand" : "border-transparent text-[#666] hover:text-ink"
                }`}
              >
                <Icon d={tab.icon} />
                {tab.label}
                {tab.href === "/my-rides" && <Badge count={pending} />}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/post"
          aria-current={path.startsWith("/post") ? "page" : undefined}
          className="btn ml-auto flex items-center gap-2 bg-brand px-5 py-2.5 text-[16px] text-white hover:bg-brand-dark"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
            <path d="M12 5v14M5 12h14" />
          </svg>
          Post a ride
        </Link>
      </nav>
    </header>
  );
}

/**
 * Page wrapper. Phones: a single column with the tab bar at the bottom.
 * Laptops: a top nav bar and a wider column (`wide` for the ride feed grid).
 */
export function AppPage({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <>
      <TopNav />
      <div className={`mx-auto min-h-dvh max-w-md bg-paper pb-28 md:min-h-[calc(100dvh-4rem)] md:px-4 md:pb-16 md:pt-4 ${wide ? "md:max-w-6xl" : "md:max-w-3xl"}`}>
        {children}
      </div>
      <BottomNav />
    </>
  );
}
