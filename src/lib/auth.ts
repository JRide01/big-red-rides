export const ALLOWED_DOMAIN = "denison.edu";

/** Client-side check for a friendly error. The database enforces this too. */
export function isDenisonEmail(email: string) {
  const e = email.trim().toLowerCase();
  return /^[^\s@]+@denison\.edu$/.test(e);
}

/** Turn Supabase auth errors into something a student can act on. */
export function friendlyAuthError(message: string) {
  const m = message.toLowerCase();
  if (m.includes("database error saving new user") || m.includes("denison.edu")) {
    return `Only @${ALLOWED_DOMAIN} email addresses can sign up.`;
  }
  if (m.includes("rate limit") || m.includes("security purposes")) {
    return "Too many attempts. Wait a minute, then try again.";
  }
  if (m.includes("expired") || m.includes("invalid")) {
    return "That code is wrong or has expired. Check your email or send a new one.";
  }
  return message;
}
