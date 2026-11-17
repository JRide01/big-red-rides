import type { Metadata } from "next";
import Link from "next/link";
import { RideCard } from "@/components/feed/RideCard";
import { Wordmark } from "@/components/Wordmark";
import { MOCK_RIDES } from "@/lib/mock-rides";

// Sample rides use dates relative to today, so rebuild the page hourly.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "How it works",
  description: "Big Red Rides: carpools, airport runs and Uber splits, only for Denison students.",
};

/*
 * Public showcase page, styled after denison.edu: big condensed red headlines
 * on warm off-white, underlined section titles, generous readable body text,
 * hairline rules instead of floating cards, and rectangular all-caps buttons.
 */
export default function AboutPage() {
  return (
    <div className="bg-paper text-[#3a3a3a]">
      {/* Top bar */}
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 md:px-8">
          <Link href="/about" aria-label="Big Red Rides home">
            <Wordmark />
          </Link>
          <nav className="flex items-center gap-5">
            <a href="#how" className="btn hidden text-[15px] text-ink hover:text-brand md:inline">
              How it works
            </a>
            <Link href="/" className="btn hidden text-[15px] text-ink hover:text-brand md:inline">
              Open the app
            </Link>
            <Link href="/try" className="btn bg-gold px-4 py-2 text-[15px] text-ink hover:bg-[#d89d00]">
              Test it out →
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero: big red headline on off-white, Denison's red button panel */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-12 md:grid-cols-[1.15fr_1fr] md:px-8 md:pt-16">
        <div>
          <h1 className="display text-[72px] leading-[0.86] tracking-[0.1em] text-brand md:text-[120px]">
            Get off
            <br />
            the Hill.
          </h1>
          <p className="mt-6 max-w-[34rem] text-[20px] leading-relaxed">
            Big Red Rides connects Denison students who are going the same way: airport runs, weekend trips, break
            travel and grocery runs. Offer a seat, ask for one, or split an Uber, then plan the details in a private
            group chat.
          </p>

          <div className="mt-8 max-w-md bg-brand p-6 md:p-7">
            <Link
              href="/try"
              className="btn flex items-center justify-between bg-gold px-6 py-4 text-[22px] text-ink hover:bg-[#d89d00]"
            >
              Test it out
              <span aria-hidden>→</span>
            </Link>
            <p className="mt-2 text-[15px] text-white/90">Try the full app with sample rides. No account needed.</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Link href="/" className="btn bg-white px-4 py-3 text-center text-[16px] text-brand hover:bg-paper">
                Open the app
              </Link>
              <a href="#how" className="btn bg-brand-deep px-4 py-3 text-center text-[16px] text-white hover:bg-[#7e1417]">
                How it works
              </a>
            </div>
          </div>
        </div>
        <div className="flex justify-center md:justify-end">
          <Phone label="The ride feed">
            <FeedScreen />
          </Phone>
        </div>
      </section>

      {/* The problem: editorial two-column, like Denison's "Prepared for Life" */}
      <section className="border-t border-line bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-[1fr_1.3fr] md:gap-16 md:px-8 md:py-20">
          <SectionTitle eyebrow="Why it matters">Leaving campus shouldn&apos;t be this hard.</SectionTitle>
          <div className="space-y-6 text-[19px] leading-relaxed">
            <p>
              Granville is a great place to live and a hard place to leave. Students without cars rely on friends, a
              long Uber to Columbus, or a post in a group chat that scrolls away before anyone answers.
            </p>
            <ul className="space-y-4 border-l-4 border-brand pl-6">
              <li>
                <strong className="text-ink">Everyone travels on the same days.</strong> Break weeks send students to
                CMH and home at once, often in cars with empty seats.
              </li>
              <li>
                <strong className="text-ink">Solo Ubers add up.</strong> Split four ways, a ride to the airport costs a
                quarter as much.
              </li>
              <li>
                <strong className="text-ink">Asking is awkward and scattered.</strong> &ldquo;Anyone driving to
                Columbus Friday?&rdquo; gets lost across a dozen GroupMes.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Three ways: columns divided by rules, no cards */}
      <section className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
        <SectionTitle eyebrow="Three ways to ride">One place for every trip off campus.</SectionTitle>
        <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-0">
          <Way color="text-brand" rule="border-t-brand" label="Offer a ride" example="Ohio State · Fri 4 PM · 3 seats · $8 each">
            Driving somewhere? Post your empty seats and, if you like, a price per seat to cover gas.
          </Way>
          <Way color="text-[#8a6400]" rule="border-t-gold" label="Request a ride" example="Boston · Thanksgiving break · 1 seat">
            Need to get somewhere? Post where and when you&apos;re going, and drivers heading that way can offer to take
            you.
          </Way>
          <Way color="text-slate" rule="border-t-slate" label="Split an Uber" example="CMH · 6 AM · $60 total · about $15 each">
            Booking an Uber or Lyft? Find one to three people to share it. The app shows what each person pays.
          </Way>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-4 border-t border-line bg-white">
        <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
          <SectionTitle eyebrow="How it works">From posting to pickup in four steps.</SectionTitle>
          <div className="mt-12 grid items-start gap-12 lg:grid-cols-[1fr_auto_auto] lg:gap-10">
            <ol className="divide-y divide-line border-y border-line">
              <Step n="01" title="Sign in with your Denison email">
                Only @denison.edu addresses can join. The rule lives in the database, so it can&apos;t be bypassed.
              </Step>
              <Step n="02" title="Post a trip, or find one">
                Filter by Airport, Weekend Trip, Break Travel or Local/Grocery, or search for a destination.
              </Step>
              <Step n="03" title="Request a seat">
                The host gets an email, reads your note and taps Accept. Seat counts update on their own.
              </Step>
              <Step n="04" title="Plan it in a private chat">
                The host and accepted riders share a live group chat for the pickup spot, luggage and timing.
              </Step>
            </ol>
            <Phone label="A ride page">
              <RideScreen />
            </Phone>
            <Phone label="The group chat">
              <ChatScreen />
            </Phone>
          </div>
          <div className="mt-12">
            <Link href="/try" className="btn inline-flex items-center gap-3 bg-gold px-7 py-4 text-[20px] text-ink hover:bg-[#d89d00]">
              Test it out yourself <span aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Built for Denison: dark band with a 2×2 list */}
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
          <SectionTitle eyebrow="Built for Denison" dark>
            Small details that make it work.
          </SectionTitle>
          <dl className="mt-10 grid gap-x-16 gap-y-8 md:grid-cols-2">
            <Feature title="Denison students only">
              Every account is an @denison.edu address. No strangers from off campus.
            </Feature>
            <Feature title="Private by default">Group chats are visible only to the host and accepted riders.</Feature>
            <Feature title="Email updates">
              Hosts hear about new requests. Riders hear &ldquo;You&apos;re in!&rdquo; the moment they&apos;re accepted.
            </Feature>
            <Feature title="Every report is reviewed">
              Any ride or chat can be reported in two taps. Admins get an email and can cancel a ride.
            </Feature>
            <Feature title="Share to any group chat">
              One tap sends a ride link to GroupMe or iMessage. It opens straight to that ride after sign-in.
            </Feature>
            <Feature title="Works like an app">
              Add it to an iPhone or Android home screen and it opens full-screen with its own icon.
            </Feature>
          </dl>
        </div>
      </section>

      {/* Roadmap: a simple timeline */}
      <section className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
        <SectionTitle eyebrow="Roadmap">From prototype to the App Store.</SectionTitle>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-0">
          <Stage when="Now" title="Web app" items={["Live at big-red-rides.vercel.app", "Installs on any phone", "Posting, joining, chat and email updates"]} />
          <Stage when="Next" title="Campus launch" items={["Sign in with Denison SSO and Duo", "Push notifications", "Pilot before Thanksgiving and winter break"]} />
          <Stage when="Later" title="Native apps" items={["iPhone and Android apps from the same code", "Ride reminders the night before", "Venmo handles for easy payback"]} last />
        </ol>
      </section>

      {/* Closing call to action, in Denison's red button panel */}
      <section className="bg-brand text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-14 md:grid-cols-[1fr_auto] md:px-8">
          <div>
            <p className="display text-[48px] leading-none tracking-[0.08em] md:text-[64px]">Going somewhere?</p>
            <p className="mt-3 font-serif text-[20px] italic text-white/90">Someone on the Hill is probably going too.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/try" className="btn bg-gold px-7 py-4 text-center text-[20px] text-ink hover:bg-[#d89d00]">
              Test it out →
            </Link>
            <Link href="/" className="btn bg-white px-7 py-4 text-center text-[20px] text-brand hover:bg-paper">
              Open the app
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-brand-deep text-white/80">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-[14px] md:flex-row md:justify-between md:px-8">
          <span className="display tracking-[0.12em] text-white">Big Red Rides</span>
          <span>
            <Link href="/terms" className="underline underline-offset-4 hover:text-white">
              Terms
            </Link>{" "}
            ·{" "}
            <Link href="/privacy" className="underline underline-offset-4 hover:text-white">
              Privacy
            </Link>{" "}
            ·{" "}
            <Link href="/safety" className="underline underline-offset-4 hover:text-white">
              Safety
            </Link>{" "}
            · An independent student project, not affiliated with or endorsed by Denison University.
          </span>
        </div>
      </footer>
    </div>
  );
}

/* ───────────── building blocks ───────────── */

/** Denison-style section heading: small red label, big condensed title with a thick underline. */
function SectionTitle({ eyebrow, children, dark = false }: { eyebrow: string; children: React.ReactNode; dark?: boolean }) {
  return (
    <div>
      <p
        className={`font-[family-name:var(--nf-display)] text-[16px] font-semibold uppercase tracking-[0.2em] ${
          dark ? "text-gold" : "text-brand"
        }`}
      >
        {eyebrow}
      </p>
      {/* One solid bar under the whole heading (an underline would cut through wrapped lines). */}
      <h2
        className={`display mt-3 w-fit max-w-3xl border-b-[6px] pb-4 text-[42px] leading-[1.02] tracking-[0.06em] md:text-[58px] ${
          dark ? "border-gold text-white" : "border-ink text-ink"
        }`}
      >
        {children}
      </h2>
    </div>
  );
}

function Way({
  color,
  rule,
  label,
  example,
  children,
}: {
  color: string;
  rule: string;
  label: string;
  example: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`border-t-[6px] ${rule} pt-5 md:border-l md:border-l-line md:px-8 md:first:border-l-0 md:first:pl-0`}>
      <h3 className={`display text-[32px] tracking-[0.06em] ${color}`}>{label}</h3>
      <p className="mt-3 text-[19px] leading-relaxed">{children}</p>
      <p className="mt-4 font-serif text-[16px] italic text-[#666]">e.g. {example}</p>
    </div>
  );
}

function Step({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-6 py-6">
      <span className="display w-14 shrink-0 text-[40px] leading-none text-brand">{n}</span>
      <div>
        <h3 className="display text-[26px] tracking-[0.05em] text-ink">{title}</h3>
        <p className="mt-1.5 text-[18px] leading-relaxed">{children}</p>
      </div>
    </li>
  );
}

function Feature({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-white/25 pt-5">
      <dt className="display text-[26px] tracking-[0.06em] text-white">{title}</dt>
      <dd className="mt-2 text-[18px] leading-relaxed text-white/85">{children}</dd>
    </div>
  );
}

function Stage({ when, title, items, last = false }: { when: string; title: string; items: string[]; last?: boolean }) {
  return (
    <li className="relative md:pr-10">
      <div className="flex items-center gap-3">
        <span className="h-4 w-4 shrink-0 rounded-full bg-brand" />
        <span className={`hidden h-[3px] flex-1 md:block ${last ? "bg-transparent" : "bg-line"}`} />
      </div>
      <p className="mt-4 font-[family-name:var(--nf-display)] text-[15px] font-semibold uppercase tracking-[0.2em] text-brand">
        {when}
      </p>
      <h3 className="display mt-1 text-[32px] tracking-[0.06em] text-ink">{title}</h3>
      <ul className="mt-3 space-y-2 text-[18px] leading-snug">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </li>
  );
}

/** A phone-shaped frame for showing real screens with sample data. */
function Phone({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <figure className="flex flex-col items-center">
      <div className="w-[290px] rounded-[36px] bg-[#1d1d1f] p-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.35)]">
        <div className="relative h-[560px] overflow-hidden rounded-[28px] bg-paper text-text">
          <div className="absolute left-1/2 top-2 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-[#1d1d1f]" />
          <div className="pointer-events-none h-full select-none overflow-hidden pt-8" aria-hidden inert>
            {children}
          </div>
        </div>
      </div>
      <figcaption className="mt-3 font-serif text-[14px] italic opacity-80">{label}</figcaption>
    </figure>
  );
}

function MiniNav({ active }: { active: string }) {
  const tabs = ["Rides", "My Rides", "+", "Chats", "Profile"];
  return (
    <div className="absolute inset-x-0 bottom-0 grid grid-cols-5 items-center border-t border-line bg-white px-1 py-2">
      {tabs.map((t) =>
        t === "+" ? (
          <span key={t} className="mx-auto -mt-5 flex h-9 w-9 items-center justify-center rounded-full bg-brand text-[20px] text-white">
            +
          </span>
        ) : (
          <span
            key={t}
            className={`text-center font-[family-name:var(--nf-display)] text-[9px] font-semibold uppercase tracking-wide ${
              t === active ? "text-brand" : "text-[#888]"
            }`}
          >
            {t}
          </span>
        ),
      )}
    </div>
  );
}

function FeedScreen() {
  const rides = [MOCK_RIDES[1], MOCK_RIDES[0], MOCK_RIDES[2]];
  return (
    <div className="relative h-full">
      <div className="origin-top-left scale-[0.78] px-4" style={{ width: "128%" }}>
        <Wordmark />
        <p className="display mt-3 text-[40px] text-brand">Find a ride</p>
        <div className="mt-3 grid grid-cols-4 border-b border-line text-center font-[family-name:var(--nf-display)] text-[14px] font-semibold uppercase tracking-wider">
          <span className="border-b-[3px] border-brand pb-1.5 text-brand">All</span>
          <span className="pb-1.5">Offers</span>
          <span className="pb-1.5">Requests</span>
          <span className="pb-1.5">Splits</span>
        </div>
        <div className="mt-3 space-y-3">
          {rides.map((r) => (
            <RideCard key={r.id} ride={r} />
          ))}
        </div>
      </div>
      <MiniNav active="Rides" />
    </div>
  );
}

function RideScreen() {
  return (
    <div className="relative h-full px-4">
      <p className="btn text-[11px] text-brand-dark">← Back to rides</p>
      <p className="mt-2 font-[family-name:var(--nf-display)] text-[11px] font-semibold uppercase tracking-widest text-slate">
        Split Uber / Airport
      </p>
      <p className="display mt-1 text-[30px] leading-none text-brand">CMH – John Glenn Airport</p>
      <p className="mt-1 font-serif text-[12px] italic">from Denison University</p>
      <div className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded bg-line text-[12px]">
        {[
          ["Leaving", "Tue, Nov 24 · 6:00 AM"],
          ["Spots", "2 left"],
          ["Cost", "~$15 each"],
          ["Host", "Maya R. '27"],
        ].map(([k, v]) => (
          <div key={k} className="bg-white px-2.5 py-2">
            <p className="font-[family-name:var(--nf-display)] text-[9px] font-semibold uppercase tracking-widest">{k}</p>
            <p className="font-semibold text-ink">{v}</p>
          </div>
        ))}
      </div>
      <p className="display mt-4 text-[18px] text-ink">Request to join</p>
      <div className="mt-1.5 rounded border border-[#bbb] bg-white px-2.5 py-2 text-[12px] text-[#888]">
        One suitcase + a backpack. Pickup at Slayter?
      </div>
      <div className="btn mt-2 bg-brand py-2.5 text-center text-[13px] text-white">Send request →</div>
      <p className="display mt-4 text-[18px] text-ink">Questions (1)</p>
      <div className="mt-1 border-b border-line pb-2 text-[12px]">
        <p>
          <strong className="text-ink">Sam K. &apos;28</strong> · Room for skis?
        </p>
        <p className="mt-0.5">
          <strong className="text-ink">Maya R. &apos;27</strong>{" "}
          <span className="btn bg-brand px-1 text-[8px] text-white">Host</span> · It&apos;s an XL, so yes!
        </p>
      </div>
      <MiniNav active="Rides" />
    </div>
  );
}

function ChatScreen() {
  const msgs: { me?: boolean; who?: string; host?: boolean; text: string }[] = [
    { who: "Maya R. '27", host: true, text: "Uber's booked for 5:50. Meet outside Slayter?" },
    { me: true, text: "Works for me! I'll have one big bag." },
    { who: "Chris L. '29", text: "Same. Venmo you after?" },
    { who: "Maya R. '27", host: true, text: "Yep, $15 each. See you there 🙌" },
  ];
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line px-4 pb-2">
        <p className="btn text-[11px] text-brand-dark">← Ride details</p>
        <p className="display text-[22px] text-brand">CMH – John Glenn Airport</p>
        <p className="text-[11px]">Tue, Nov 24 · 6:00 AM · private chat</p>
      </div>
      <div className="flex-1 space-y-2.5 px-3 py-3">
        <p className="btn text-center text-[10px] text-[#888]">Today</p>
        {msgs.map((m, i) => (
          <div key={i} className={`flex flex-col ${m.me ? "items-end" : "items-start"}`}>
            {!m.me && (
              <span className="mb-0.5 text-[10px] font-semibold text-ink">
                {m.who}
                {m.host && <span className="btn ml-1 bg-brand px-1 text-[8px] text-white">Host</span>}
              </span>
            )}
            <span
              className={`max-w-[82%] rounded-lg px-2.5 py-1.5 text-[12px] ${
                m.me ? "bg-brand text-white" : "bg-white text-ink shadow-[0_1px_2px_rgba(0,0,0,0.1)]"
              }`}
            >
              {m.text}
            </span>
          </div>
        ))}
      </div>
      <div className="flex gap-1.5 border-t border-line bg-white px-2.5 py-2">
        <div className="flex-1 rounded border border-[#bbb] px-2 py-1.5 text-[11px] text-[#999]">Message the group…</div>
        <div className="btn bg-brand px-2.5 py-1.5 text-[11px] text-white">Send</div>
      </div>
    </div>
  );
}
