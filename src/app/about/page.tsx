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
 * Public showcase page: explains the idea with real screens filled with sample
 * data, so it can be shown to anyone without an account.
 */
export default function AboutPage() {
  return (
    <div className="bg-paper text-text">
      {/* Hero */}
      <header className="bg-brand text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-14 pt-6 md:grid-cols-[1.1fr_1fr] md:px-8 md:pb-20">
          <div>
            <div className="flex items-center justify-between md:justify-start md:gap-8">
              <Wordmark size="lg" inverted />
              <Link href="/" className="btn text-[15px] text-white/90 underline-offset-4 hover:underline md:hidden">
                Open app →
              </Link>
            </div>
            <h1 className="display mt-10 text-[64px] leading-[0.88] md:text-[96px]">
              Get off
              <br />
              the Hill.
            </h1>
            <p className="mt-5 max-w-lg font-serif text-[20px] italic text-white/90">
              Carpools, airport runs and Uber splits, only for Denison students. Post where you&apos;re going, find
              people going the same way, and sort out the details in a private group chat.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/" className="btn bg-white px-6 py-3.5 text-[18px] text-brand hover:bg-paper">
                Open the app →
              </Link>
              <a href="#how" className="btn border border-white/70 px-6 py-3.5 text-[18px] text-white hover:bg-white/10">
                How it works
              </a>
            </div>
          </div>
          <div className="flex justify-center md:justify-end">
            <Phone label="The feed">
              <FeedScreen />
            </Phone>
          </div>
        </div>
      </header>

      {/* The problem */}
      <Section eyebrow="The problem" title="Granville is beautiful. It's also far from everything.">
        <div className="grid gap-4 md:grid-cols-3">
          <Fact title="Break travel" body="Everyone heads to CMH or home on the same few days, and most cars leave with empty seats." />
          <Fact title="Solo Ubers add up" body="A ride to the airport is easier to afford when three or four students split one car." />
          <Fact title="Group chats get lost" body="“Anyone driving to Columbus Friday?” gets buried in a dozen GroupMes and never answered." />
        </div>
      </Section>

      {/* Three ways */}
      <Section eyebrow="Three ways to ride" title="One place for every trip off campus.">
        <div className="grid gap-4 md:grid-cols-3">
          <Way color="bg-brand" label="Offer a ride" body="Driving somewhere? Post your empty seats and an optional price per seat." example="Ohio State, Fri 4pm · 3 seats · $8" />
          <Way color="bg-gold" label="Request a ride" body="Need to get somewhere? Post where and when, and drivers can offer to take you." example="Boston, Thanksgiving break · 1 seat" />
          <Way color="bg-slate" label="Split an Uber" body="Booking an Uber or Lyft? Find 1–3 people to share it. The app shows each person's share." example="CMH, 6am · $60 total · ~$15 each" />
        </div>
      </Section>

      {/* How it works */}
      <section id="how" className="scroll-mt-4 bg-white">
        <div className="mx-auto max-w-6xl px-5 py-16 md:px-8">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="display mt-2 text-[40px] text-ink md:text-[56px]">Four steps, start to pickup.</h2>
          <div className="mt-10 grid items-start gap-10 md:grid-cols-[1fr_auto_auto] md:gap-8">
            <ol className="space-y-6">
              <Step n={1} title="Sign in with your Denison email">
                Only @denison.edu addresses can join, enforced by the database itself, not just the screen.
              </Step>
              <Step n={2} title="Post a trip, or find one">
                Filter by Airport, Weekend Trip, Break Travel or Local/Grocery, or search a destination.
              </Step>
              <Step n={3} title="Request to join">
                The host gets an email, sees your message and seat count, and taps Accept. Seats update automatically.
              </Step>
              <Step n={4} title="Coordinate in a private chat">
                Once accepted, the host and riders get a live group chat for pickup spot, luggage and timing.
              </Step>
            </ol>
            <Phone label="A ride page">
              <RideScreen />
            </Phone>
            <Phone label="The group chat">
              <ChatScreen />
            </Phone>
          </div>
        </div>
      </section>

      {/* Built for Denison */}
      <Section eyebrow="Built for Denison" title="Small details that make it work.">
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          <Fact title="Denison-only" body="Every account is an @denison.edu address. No strangers from outside campus." />
          <Fact title="Private by default" body="Chats are visible only to the host and accepted riders. Security rules live in the database." />
          <Fact title="Email updates" body="Hosts hear about new requests; riders hear “You're in!” the moment they're accepted." />
          <Fact title="Works like an app" body="Add it to your home screen on iPhone or Android. It opens full-screen with its own icon." />
        </div>
      </Section>

      {/* Roadmap */}
      <Section eyebrow="Roadmap" title="From prototype to the App Store.">
        <ol className="grid gap-4 md:grid-cols-3">
          <Stage when="Now" title="Web app" items={["Live at big-red-rides.vercel.app", "Installable on phones", "Posting, joining, chat, email updates"]} />
          <Stage when="Next" title="Campus launch" items={["Sign in with Denison SSO + Duo", "Push notifications", "Pilot before Thanksgiving & winter break"]} />
          <Stage when="Later" title="Native apps" items={["iPhone & Android apps from the same code", "Ride reminders the night before", "Venmo handles for easy payback"]} />
        </ol>
      </Section>

      {/* CTA */}
      <section className="bg-brand text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-5 py-14 md:flex-row md:items-center md:justify-between md:px-8">
          <div>
            <p className="display text-[44px] leading-none md:text-[56px]">Going somewhere?</p>
            <p className="mt-2 font-serif text-[18px] italic text-white/90">Someone on the Hill is probably going too.</p>
          </div>
          <Link href="/" className="btn bg-white px-7 py-4 text-[20px] text-brand hover:bg-paper">
            Open Big Red Rides →
          </Link>
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-5 py-8 text-[13px] text-[#777] md:px-8">
        A student project. Not an official Denison University service.
      </footer>
    </div>
  );
}

/* ───────────── building blocks ───────────── */

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-[family-name:var(--nf-display)] text-[15px] font-semibold uppercase tracking-[0.18em] text-brand">
      {children}
    </p>
  );
}

function Section({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 md:px-8">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="display mt-2 max-w-3xl text-[40px] text-ink md:text-[56px]">{title}</h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}

function Fact({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-md border-t-4 border-brand bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
      <h3 className="display text-[24px] text-ink">{title}</h3>
      <p className="mt-2 text-[16px] leading-snug">{body}</p>
    </div>
  );
}

function Way({ color, label, body, example }: { color: string; label: string; body: string; example: string }) {
  return (
    <div className="overflow-hidden rounded-md bg-white shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
      <div className={`${color} h-2`} />
      <div className="p-5">
        <h3 className="display text-[28px] text-ink">{label}</h3>
        <p className="mt-2 text-[16px] leading-snug">{body}</p>
        <p className="mt-4 border-t border-line pt-3 font-serif text-[15px] italic">e.g. {example}</p>
      </div>
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="display flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-[22px] text-white">
        {n}
      </span>
      <div>
        <h3 className="display text-[24px] text-ink">{title}</h3>
        <p className="mt-1 text-[16px] leading-snug">{children}</p>
      </div>
    </li>
  );
}

function Stage({ when, title, items }: { when: string; title: string; items: string[] }) {
  return (
    <li className="rounded-md bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
      <span className="btn bg-ink px-2 py-0.5 text-[12px] text-white">{when}</span>
      <h3 className="display mt-3 text-[28px] text-ink">{title}</h3>
      <ul className="mt-2 space-y-1.5 text-[16px]">
        {items.map((i) => (
          <li key={i} className="flex gap-2">
            <span className="text-brand">▸</span>
            {i}
          </li>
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
