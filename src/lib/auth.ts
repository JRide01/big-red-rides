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
  if (m.includes("invalid login credentials")) {
    return "Wrong email or password. New here? Use Create account.";
  }
  if (m.includes("already registered") || m.includes("already been registered")) {
    return "There's already an account with that email. Use Sign in instead.";
  }
  if (m.includes("email not confirmed")) {
    return "Confirm your email first: click the link we sent you, then sign in.";
  }
  if (m.includes("rate limit") || m.includes("security purposes")) {
    return "Too many attempts. Wait a minute, then try again.";
  }
  if (m.includes("password") && m.includes("weak")) {
    return "Pick a stronger password: at least 8 characters, not a common one.";
  }
  return message;
}

/** The four current class years. Seniors graduate in May, so from June on the senior class is next year's. */
export const CLASS_YEARS = (() => {
  const now = new Date();
  const senior = now.getFullYear() + (now.getMonth() >= 5 ? 1 : 0);
  return Array.from({ length: 4 }, (_, i) => senior + i);
})();
