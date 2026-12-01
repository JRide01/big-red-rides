import nodemailer from "nodemailer";

// Server-only. Prefers Resend (mail from @bigredrides.app, which Denison's
// email accepts); falls back to the old Gmail account if Resend isn't set up.
const resendKey = process.env.RESEND_API_KEY;
const gmailUser = process.env.GMAIL_USER;
const gmailPass = process.env.GMAIL_APP_PASSWORD;

const FROM = resendKey
  ? `"Big Red Rides" <${process.env.EMAIL_FROM ?? "rides@bigredrides.app"}>`
  : `"Big Red Rides" <${gmailUser}>`;

export const isEmailConfigured = Boolean(resendKey || (gmailUser && gmailPass));

const transport = resendKey
  ? nodemailer.createTransport({ host: "smtp.resend.com", port: 465, secure: true, auth: { user: "resend", pass: resendKey } })
  : gmailUser && gmailPass
    ? nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user: gmailUser, pass: gmailPass } })
    : null;

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Big Red Rides–styled email: heading, a few lines of text, and one button. */
export function renderEmail(opts: { heading: string; lines: string[]; buttonText: string; buttonUrl: string }) {
  const body = opts.lines.map((l) => `<p style="font-size:15px;margin:0 0 12px">${esc(l)}</p>`).join("");
  return `<div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;color:#262626">
  <div style="background:#c8102e;color:#ffffff;padding:14px 20px;font-weight:bold;letter-spacing:3px;font-size:18px">BIG RED RIDES</div>
  <div style="padding:24px 20px;background:#ffffff;border:1px solid #e5e0dc;border-top:0">
    <p style="font-size:20px;font-weight:bold;margin:0 0 14px;color:#c8102e">${esc(opts.heading)}</p>
    ${body}
    <p style="margin:20px 0 0"><a href="${esc(opts.buttonUrl)}" style="display:inline-block;background:#c8102e;color:#ffffff;text-decoration:none;font-weight:bold;letter-spacing:1px;padding:12px 18px;border-radius:3px">${esc(opts.buttonText)}</a></p>
    <p style="color:#777777;font-size:12px;margin:24px 0 0">You're getting this because you use Big Red Rides with your Denison email.</p>
  </div>
</div>`;
}

export async function sendEmail(to: string | string[], subject: string, html: string, text: string) {
  if (!transport) return { skipped: true as const };
  await transport.sendMail({ from: FROM, replyTo: "ridesbigred@gmail.com", to, subject, html, text });
  return { skipped: false as const };
}
