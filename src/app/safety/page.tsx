import type { Metadata } from "next";
import Link from "next/link";
import { LegalFooter } from "@/components/LegalPage";
import { Wordmark } from "@/components/Wordmark";

export const metadata: Metadata = {
  title: "Safety and community guidelines",
  description: "How Big Red Rides keeps rides safe, and what we expect from everyone who uses it.",
};

/** Public page: what the app does for safety, what riders and drivers should do, and how reporting works. */
export default function SafetyPage() {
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
        <p className="font-[family-name:var(--nf-display)] text-[16px] font-semibold uppercase tracking-[0.2em] text-brand">
          Safety and community guidelines
        </p>
        <h1 className="display mt-3 text-[48px] leading-[0.95] tracking-[0.08em] text-brand md:text-[72px]">
          Ride like a good neighbor.
        </h1>
        <p className="mt-6 text-[20px] leading-relaxed">
          Big Red Rides only works if students trust each other. These are the rules everyone agrees to, the habits that
          keep rides safe, and what happens when something goes wrong.
        </p>

        <Section title="What the app does">
          <Item title="Denison students only.">
            Every account needs an @denison.edu address. The database rejects everything else.
          </Item>
          <Item title="You see who you're riding with.">
            Posts and requests show a name and class year. Hosts choose who to accept.
          </Item>
          <Item title="Chats stay private.">
            Only the host and accepted riders can read a ride&apos;s group chat. Once someone leaves, they lose access.
          </Item>
          <Item title="Every report is reviewed.">
            Any ride or chat can be reported in two taps. Reports go privately to the admins, who can cancel a ride.
          </Item>
        </Section>

        <Section title="Before you ride">
          <Item title="Meet somewhere public.">Slayter, the library or a residence hall entrance, not a back lot.</Item>
          <Item title="Tell a friend.">Share where you&apos;re going, who with, and when you expect to arrive.</Item>
          <Item title="Agree on the details in the chat.">
            Pickup time, luggage, the route and the cost. No surprises at the curb.
          </Item>
          <Item title="Trust your instincts.">
            If something feels off, you can leave a ride in the app at any time, no explanation needed.
          </Item>
        </Section>

        <Section title="If you're driving">
          <Item title="Be licensed and insured.">Only offer rides in a car you&apos;re legally allowed to drive.</Item>
          <Item title="Drive sober and undistracted.">No alcohol or drugs, phone down, seat belts on.</Item>
          <Item title="Share costs, don't sell rides.">
            Ask for a fair share of gas and tolls. Charging for profit can make you a commercial driver, which your
            insurance may not cover.
          </Item>
          <Item title="Only take as many people as you have seat belts.">And say so if plans change.</Item>
        </Section>

        <Section title="If you're riding or splitting an Uber">
          <Item title="Show up, or say so early.">Leave the ride in the app if you can&apos;t make it, so the seat opens up.</Item>
          <Item title="Pay what you agreed.">Settle up the same day.</Item>
          <Item title="Be a good passenger.">Be on time, respect the car, and keep the group chat friendly.</Item>
        </Section>

        <Section title="What isn't allowed">
          <Item title="Harassment or discrimination,">in posts, questions or chats.</Item>
          <Item title="Fake rides, spam or scams.">Post only trips you actually plan to take.</Item>
          <Item title="Sharing someone's contact details or chat messages">outside the ride without their OK.</Item>
          <Item title="Accounts for anyone who isn't a current Denison student.">Don&apos;t share your login.</Item>
        </Section>

        <div className="mt-12 border-l-[6px] border-brand bg-white p-6">
          <h2 className="display text-[30px] tracking-[0.06em] text-ink">When something goes wrong</h2>
          <ul className="mt-3 space-y-3 text-[18px] leading-relaxed">
            <li>
              <strong className="text-ink">In an emergency, call 911.</strong> On campus, you can also contact Denison
              Campus Safety.
            </li>
            <li>
              <strong className="text-ink">Report it in the app.</strong> Use &ldquo;Report this ride&rdquo; at the
              bottom of a ride page, or &ldquo;Report this chat&rdquo; at the top of a chat. The other person isn&apos;t
              told who reported them.
            </li>
            <li>
              <strong className="text-ink">What admins can do.</strong> Review the report, contact the people involved,
              cancel the ride, and remove accounts that break these rules.
            </li>
          </ul>
        </div>

        <p className="mt-10 text-[15px] leading-relaxed text-[#666]">
          Big Red Rides is a student project. It connects students who choose to travel together; it doesn&apos;t employ
          drivers, run background or driving-record checks, or provide insurance. It is not an official Denison
          University service. See the{" "}
          <Link href="/terms" className="underline">
            Terms of Service
          </Link>{" "}
          for the full details.
        </p>
        <LegalFooter />
      </main>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="display w-fit border-b-[5px] border-ink pb-2 text-[32px] tracking-[0.06em] text-ink">{title}</h2>
      <ul className="mt-5 divide-y divide-line border-y border-line">{children}</ul>
    </section>
  );
}

function Item({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <li className="py-4 text-[18px] leading-relaxed">
      <strong className="text-ink">{title}</strong> {children}
    </li>
  );
}
