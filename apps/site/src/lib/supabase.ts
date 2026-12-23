import { PostgrestClient } from "@supabase/postgrest-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined;
if (!url || !key) throw new Error("Missing VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY in repo-root .env");

const TIMEOUT_MS = 10_000;
const fetchWithTimeout: typeof fetch = (input, init) => {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  init?.signal?.addEventListener("abort", () => ctrl.abort());
  return fetch(input, { ...init, signal: ctrl.signal }).finally(() => clearTimeout(timer));
};

// The site only reads tables and inserts messages, so it skips the auth, realtime and storage clients.
export const supabase = new PostgrestClient(`${url.replace(/\/$/, "")}/rest/v1`, {
  // Same rule as supabase-js: only the older JWT anon keys may also be sent as a Bearer token.
  headers: { apikey: key, ...(!key.startsWith("sb_") && { Authorization: `Bearer ${key}` }) },
  fetch: fetchWithTimeout,
});
