import type { Metadata } from "next";
import { CONTACT_EMAIL, Clause, LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What Big Red Rides collects, who can see it, and how to delete it.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Privacy Policy"
      title="What we keep, and who sees it."
      intro={
        <p>
          Big Red Rides collects only what it needs to connect students for rides. We don&apos;t sell your information, show
          ads, or share it with Denison University.
        </p>
      }
    >
      <Clause n={1} title="What we collect">
        <ul>
          <li><strong>Account:</strong> your @denison.edu email, full name, class year, and the date you accepted the terms.</li>
          <li>
            <strong>Password:</strong> stored only as a one-way encrypted hash by our sign-in provider. We can never see it.
          </li>
          <li><strong>What you post:</strong> rides, requests to join, questions, group-chat messages, and safety reports.</li>
          <li><strong>Technical data:</strong> basic logs (such as time and browser type) that our hosting providers keep to run and protect the service.</li>
        </ul>
      </Clause>

      <Clause n={2} title="Who can see what">
        <ul>
          <li><strong>All signed-in students:</strong> your name, class year, the rides you post, and public questions on rides.</li>
          <li><strong>The host and accepted riders of a ride:</strong> that ride&apos;s group chat, and each other&apos;s email addresses so you can coordinate.</li>
          <li><strong>A ride&apos;s host:</strong> requests to join it, including your message and seat count.</li>
          <li><strong>Admins:</strong> safety reports, including who sent them. The person reported is not told who reported them.</li>
          <li><strong>Not visible to anyone else:</strong> your password, and chats for rides you aren&apos;t part of.</li>
        </ul>
      </Clause>

      <Clause n={3} title="How we use it">
        <ul>
          <li>to run the app: show rides, match riders, deliver messages;</li>
          <li>to send account and ride emails (for example &ldquo;someone wants to join your ride&rdquo;);</li>
          <li>to keep the community safe, review reports, and enforce the Terms of Service.</li>
        </ul>
        <p>We don&apos;t use your information for advertising and we don&apos;t sell or rent it to anyone.</p>
      </Clause>

      <Clause n={4} title="Services that help run the app">
        <p>Your information is stored and processed by these providers, under their own privacy and security terms:</p>
        <ul>
          <li><strong>Supabase</strong>: database and sign-in;</li>
          <li><strong>Vercel</strong>: website hosting;</li>
          <li><strong>Google (Gmail)</strong>: sending emails.</li>
        </ul>
        <p>We may also share information if the law requires it, or to protect someone&apos;s safety.</p>
      </Clause>

      <Clause n={5} title="How long we keep it, and deleting it">
        <p>
          We keep your information while your account exists. To delete your account and the information tied to it, email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-brand-dark underline">{CONTACT_EMAIL}</a> from
          your @denison.edu address. Messages you sent in group chats may remain visible to the other riders.
        </p>
      </Clause>

      <Clause n={6} title="Security">
        <p>
          Access to data is enforced by the database itself (for example, only riders can read a ride&apos;s chat), and all
          traffic is encrypted. No system is perfectly secure, so use a password you don&apos;t use anywhere else, and never
          your Denison password.
        </p>
      </Clause>

      <Clause n={7} title="Changes and contact">
        <p>
          If this policy changes, we&apos;ll update the date at the top. Questions:{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-brand-dark underline">{CONTACT_EMAIL}</a>
        </p>
      </Clause>
    </LegalPage>
  );
}
