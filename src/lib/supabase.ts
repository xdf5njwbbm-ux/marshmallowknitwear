import { createClient, FunctionsFetchError, FunctionsHttpError } from "@supabase/supabase-js";
import { serverMessage, t } from "../i18n/server";

// Publishable values only. Row-level security and the Edge Functions protect the data.
// The live academy project is the default; VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY override it
// (local development, the mocked UI test build, or a different project).
const DEFAULT_SUPABASE_URL = "https://enaptnexhwpigpwuncwh.supabase.co";
const DEFAULT_SUPABASE_KEY = "sb_publishable_entA8gvk8sAyRG9hMHBAAQ_oyvwEJL-";

// `||` (not `??`) so an empty value, e.g. an unset GitHub Actions variable, falls back to the default.
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || DEFAULT_SUPABASE_URL;
const key = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || DEFAULT_SUPABASE_KEY;

export const isConfigured = Boolean(url && key);

export const supabase = createClient(url || "http://localhost:54321", key || "missing-key", {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: "fsfl-academy-auth" },
});

/** Calls an Edge Function and turns failures into a sentence a person can act on. */
export async function callFunction<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (error) {
    if (error instanceof FunctionsHttpError) {
      let message = "";
      try {
        const payload = await error.context.json();
        message = payload?.error ?? "";
      } catch {
        message = "";
      }
      throw new Error(message ? serverMessage(message) : t("The server couldn't complete that. Please try again."));
    }
    if (error instanceof FunctionsFetchError) {
      throw new Error(t("Couldn't reach the server. Check your connection and try again."));
    }
    throw new Error(error.message ? serverMessage(error.message) : t("Something went wrong. Please try again."));
  }
  return data as T;
}

/** Friendly text for Supabase/Postgres errors. */
export function friendly(e: unknown): string {
  const message = (e as { message?: string })?.message ?? String(e ?? "");
  if (/Failed to fetch|NetworkError|Load failed/i.test(message)) {
    return t("Couldn't reach the server. Check your connection and try again.");
  }
  if (/Invalid login credentials/i.test(message)) return t("That email and password don't match.");
  if (/banned/i.test(message)) return t("This account is deactivated. Contact your manager.");
  if (/Email not confirmed/i.test(message)) return t("This account isn't active yet. Use the link in your invitation email.");
  if (/rate limit|too many/i.test(message)) return t("Too many attempts. Wait a few minutes and try again.");
  if (/Could not find the function/i.test(message)) return t("This part of the academy is waiting on a database update.");
  if (/JWT|permission denied|42501|Administrator access required/i.test(message)) {
    return t("You don't have access to that. Try signing out and back in.");
  }
  const text = message.replace(/^Error:\s*/, "");
  return text ? serverMessage(text) : t("Something went wrong. Please try again.");
}
