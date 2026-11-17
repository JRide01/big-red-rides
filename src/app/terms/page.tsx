import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, Clause, LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The rules for using Big Red Rides.",
};

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Terms of Service"
      title="The fine print, in plain English."
      intro={
        <>
          <p>
            These terms are an agreement between you and the operator of Big Red Rides (&ldquo;we&rdquo;, &ldquo;us&rdquo;).
            By creating an account or using the app, you agree to them. If you don&apos;t agree, please don&apos;t use Big Red Rides.
          </p>
          <p className="mt-4 border-l-[6px] border-brand bg-white p-4 text-[17px]">
            <strong className="text-ink">The short version:</strong> Big Red Rides is an independent student project, not
            part of Denison University. It only helps students find each other. Every ride is a private arrangement between
            the people in it, who take part at their own risk. We don&apos;t check drivers, cars or insurance, and we
            aren&apos;t responsible for what happens on a ride.
          </p>
        </>
      }
    >
      <Clause n={1} title="Not affiliated with Denison University">
        <p>
          Big Red Rides is run independently by a student. It is <strong>not</strong> owned, operated, sponsored, endorsed or
          reviewed by Denison University. &ldquo;Denison&rdquo; and &ldquo;Big Red&rdquo; are used only to describe who the app is
          for. Denison is not responsible for the app, its users or any ride arranged through it.
        </p>
        <p>
          Your Big Red Rides account is separate from your Denison account. <strong>Don&apos;t use your Denison password
          here</strong>; choose a password you use nowhere else.
        </p>
      </Clause>

      <Clause n={2} title="Who can use it">
        <ul>
          <li>You must be a current Denison student with an active @denison.edu email address.</li>
          <li>You must be at least 18 years old.</li>
          <li>You must give your real name and class year, and keep one account for yourself only.</li>
        </ul>
        <p>We may suspend or remove any account at any time, for any reason, including breaking these terms.</p>
      </Clause>

      <Clause n={3} title="What Big Red Rides is (and isn't)">
        <p>
          Big Red Rides is a bulletin board: students post trips, ask to join, and message each other. That&apos;s all it does.
        </p>
        <ul>
          <li>We are <strong>not</strong> a transportation company, taxi service, carrier or rideshare company.</li>
          <li>We don&apos;t employ, hire or pay drivers, and drivers aren&apos;t our agents.</li>
          <li>
            We <strong>don&apos;t</strong> run background checks or check anyone&apos;s identity beyond their email address,
            driving record, license, vehicle, registration or insurance.
          </li>
          <li>We don&apos;t schedule, control, supervise or guarantee any ride, and we don&apos;t take part in any ride.</li>
        </ul>
        <p>Any ride, Uber split or other arrangement is solely between the students involved.</p>
      </Clause>

      <Clause n={4} title="If you drive">
        <p>You promise that whenever you offer or give a ride:</p>
        <ul>
          <li>you hold a valid driver&apos;s license and the car is registered, roadworthy and insured as the law requires;</li>
          <li>you follow all traffic laws and drive sober, rested and undistracted;</li>
          <li>you carry no more passengers than you have seat belts; and</li>
          <li>
            you only ask passengers to share actual trip costs (such as gas and tolls), not to pay you for profit. Carrying
            passengers for profit can make you a commercial driver, which personal insurance often doesn&apos;t cover. Check
            your own policy.
          </li>
        </ul>
      </Clause>

      <Clause n={5} title="If you ride or split a fare">
        <ul>
          <li>Show up on time, or leave the ride in the app if your plans change.</li>
          <li>Pay what you agreed, directly to the other student.</li>
          <li>Wear a seat belt, respect the driver and the car, and follow the driver&apos;s reasonable requests.</li>
        </ul>
      </Clause>

      <Clause n={6} title="Money between students">
        <p>
          We don&apos;t handle, process, hold or guarantee any payment. Prices and per-person estimates in the app are only
          suggestions. Any payment, refund or dispute is between the students involved.
        </p>
      </Clause>

      <Clause n={7} title="Your safety is your responsibility">
        <p>
          Traveling with people you don&apos;t know well, and traveling by car at all, involves real risks, including
          accidents, injury, property loss or damage, and the conduct of other people. <strong>You choose voluntarily whether
          to offer, accept or take part in any ride, and you accept those risks.</strong> Use your own judgment, follow the{" "}
          <Link href="/safety" className="font-semibold text-brand-dark underline">safety guidelines</Link>, and don&apos;t get
          in a car if anything feels wrong. In an emergency, call 911.
        </p>
      </Clause>

      <Clause n={8} title="Your conduct and content">
        <p>You&apos;re responsible for everything you post or send. Don&apos;t:</p>
        <ul>
          <li>harass, threaten, discriminate against or impersonate anyone;</li>
          <li>post fake rides, spam, scams, or anything illegal;</li>
          <li>share other users&apos; contact details or messages outside the ride without their permission;</li>
          <li>use the app for any commercial purpose, or try to break, scrape or misuse it.</li>
        </ul>
        <p>
          You keep ownership of what you post, and you let us store and display it so the app can work. We may remove any
          content or account, and we may review reported content.
        </p>
      </Clause>

      <Clause n={9} title="No warranties">
        <p>
          The app is provided <strong>&ldquo;as is&rdquo; and &ldquo;as available&rdquo;</strong>, without warranties of any
          kind, express or implied, including fitness for a particular purpose, accuracy, reliability or availability. We
          don&apos;t promise the app will be error-free, secure or always online, that any ride will happen, or that any
          user is who they say they are or will behave safely.
        </p>
      </Clause>

      <Clause n={10} title="Limitation of liability">
        <p>
          To the fullest extent the law allows, we (and anyone helping run the app) are <strong>not liable</strong> for any
          indirect, incidental, special, consequential or punitive damages, or for any injury, death, property damage, loss,
          theft, cost or dispute arising from rides, travel, payments, or the actions or omissions of any user, whether
          based on contract, tort (including negligence) or anything else, even if we were told it was possible.
        </p>
        <p>
          Our total liability for any claim relating to the app is limited to the greater of the amount you paid us to use
          it (the app is free, so normally $0) or $10.
        </p>
      </Clause>

      <Clause n={11} title="Release">
        <p>
          To the fullest extent the law allows, you release us from all claims, demands and damages of every kind, known
          or unknown, arising from or connected to any ride, any dispute with another user, or another user&apos;s conduct.
        </p>
      </Clause>

      <Clause n={12} title="Indemnity">
        <p>
          You agree to defend and hold us harmless from any claim, loss or cost (including reasonable legal fees) arising
          from your use of the app, your rides, your content, or your breaking these terms or the law.
        </p>
      </Clause>

      <Clause n={13} title="Privacy">
        <p>
          How we handle your information is explained in the{" "}
          <Link href="/privacy" className="font-semibold text-brand-dark underline">Privacy Policy</Link>.
        </p>
      </Clause>

      <Clause n={14} title="Changes and ending your account">
        <p>
          We may change these terms; the date at the top shows the latest version, and continuing to use the app means you
          accept the changes. You can stop using the app at any time and ask us to delete your account. We may change,
          pause or shut down the app at any time.
        </p>
      </Clause>

      <Clause n={15} title="Law and disputes">
        <p>
          These terms are governed by the laws of the State of Ohio. Any dispute will be handled in the state or federal
          courts located in Licking County, Ohio. If any part of these terms can&apos;t be enforced, the rest still applies.
          These terms (with the Privacy Policy and safety guidelines) are the whole agreement between us.
        </p>
      </Clause>

      <Clause n={16} title="Contact">
        <p>
          Questions or account deletion requests:{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-brand-dark underline">{CONTACT_EMAIL}</a>
        </p>
      </Clause>
    </LegalPage>
  );
}
