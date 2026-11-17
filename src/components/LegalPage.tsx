import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";

export const LEGAL_UPDATED = "November 17, 2026";
export const TERMS_VERSION = "2026-11-17";
export const CONTACT_EMAIL = "ridesbigred@gmail.com";

/** Shared layout for Terms, Privacy and Safety: readable column, numbered sections. */
export function LegalPage({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-paper text-[#3a3a3a]">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-3">
          <Link href="/" aria-label="Big Red Rides">
            <Wordmark />
          </Link>
          <Link href="/" className="btn text-[15px] text-brand-dark underline-offset-4 hover:underline">
            Back to the app →
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 pb-20 pt-10">
        <p className="font-[family-name:var(--nf-display)] text-[16px] font-semibold uppercase tracking-[0.2em] text-brand">{eyebrow}</p>
        <h1 className="display mt-3 text-[48px] leading-[0.95] tracking-[0.08em] text-brand md:text-[64px]">{title}</h1>
        <p className="mt-3 text-[15px] text-[#666]">Last updated {LEGAL_UPDATED}</p>
        <div className="mt-6 text-[19px] leading-relaxed">{intro}</div>
        <div className="mt-6">{children}</div>
        <LegalFooter />
      </main>
    </div>
  );
}

export function Clause({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-7" id={`s${n}`}>
      <h2 className="display text-[26px] tracking-[0.05em] text-ink">
        <span className="text-brand">{n}.</span> {title}
      </h2>
      <div className="mt-3 space-y-3 text-[17px] leading-relaxed [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_strong]:text-ink [&_ul]:space-y-1.5">
        {children}
      </div>
    </section>
  );
}

export function LegalFooter() {
  return (
    <nav aria-label="Legal" className="mt-12 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-6 text-[15px]">
      <Link href="/terms" className="text-brand-dark underline underline-offset-4">Terms of Service</Link>
      <Link href="/privacy" className="text-brand-dark underline underline-offset-4">Privacy Policy</Link>
      <Link href="/safety" className="text-brand-dark underline underline-offset-4">Safety guidelines</Link>
      <span className="text-[#777]">Independent of Denison University.</span>
    </nav>
  );
}
