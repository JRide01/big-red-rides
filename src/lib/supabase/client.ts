import { createBrowserClient } from "@supabase/ssr";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * True once you've added your Supabase keys to .env.local.
 * Set NEXT_PUBLIC_DEMO=1 to force demo mode (sample data, no login) anyway.
 */
export const isSupabaseConfigured = Boolean(url && anonKey) && process.env.NEXT_PUBLIC_DEMO !== "1";

export function createClient() {
  if (!url || !anonKey) {
    throw new Error("Supabase keys missing: copy .env.example to .env.local and fill them in.");
  }
  return createBrowserClient(url, anonKey);
}
