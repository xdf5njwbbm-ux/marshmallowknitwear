// Server-side plumbing shared by the Edge Functions (Deno runtime).
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";
import { allowedOrigin, sha256Hex } from "./core.ts";

export type Db = SupabaseClient;
export type Admin = { id: string; email: string; full_name: string };

export class HttpError extends Error {
  constructor(public status: number, message: string, public code?: string) {
    super(message);
  }
}

export function env(name: string): string {
  return Deno.env.get(name)?.trim() ?? "";
}

/** Where the app is hosted, e.g. https://training.furnituresourcefl.com (no trailing slash). */
export function siteUrl(): string {
  const url = env("SITE_URL");
  if (!url) throw new HttpError(500, "SITE_URL is not set for the Edge Functions.");
  return url.replace(/\/+$/, "");
}

export function adminClient(): Db {
  return createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function corsHeaders(req: Request): Record<string, string> {
  let site = "";
  try {
    site = siteUrl();
  } catch {
    site = "";
  }
  const extra = env("EXTRA_ALLOWED_ORIGINS").split(",").map((s) => s.trim()).filter(Boolean);
  return {
    "Access-Control-Allow-Origin": allowedOrigin(req.headers.get("Origin"), site, extra),
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
}

/** Wraps a handler with CORS, JSON parsing and consistent error responses. */
export function serve(handler: (req: Request, body: Record<string, unknown>) => Promise<unknown>) {
  Deno.serve(async (req) => {
    const headers = { ...corsHeaders(req), "Content-Type": "application/json" };
    if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(req) });
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Use POST." }), { status: 405, headers });
    }
    try {
      let body: Record<string, unknown> = {};
      try {
        body = (await req.json()) ?? {};
      } catch {
        throw new HttpError(400, "The request was not valid JSON.");
      }
      const result = await handler(req, body);
      return new Response(JSON.stringify(result ?? { ok: true }), { status: 200, headers });
    } catch (e) {
      if (e instanceof HttpError) {
        return new Response(JSON.stringify({ error: e.message, code: e.code }), { status: e.status, headers });
      }
      console.error(e);
      return new Response(JSON.stringify({ error: "Something went wrong on our side. Please try again." }), {
        status: 500,
        headers,
      });
    }
  });
}

/** Confirms the caller is the signed-in, active administrator. */
export async function requireAdmin(req: Request, db: Db): Promise<Admin> {
  const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!jwt) throw new HttpError(401, "Please sign in again.");
  const { data, error } = await db.auth.getUser(jwt);
  if (error || !data.user) throw new HttpError(401, "Your session has expired. Please sign in again.");
  const { data: profile } = await db
    .from("profiles")
    .select("id, email, full_name, role, status")
    .eq("id", data.user.id)
    .maybeSingle();
  if (!profile || profile.role !== "admin" || profile.status !== "active") {
    throw new HttpError(403, "Only the administrator can do that.");
  }
  return { id: profile.id, email: profile.email, full_name: profile.full_name };
}

export function clientIp(req: Request): string {
  return (
    req.headers.get("cf-connecting-ip") ??
    req.headers.get("x-real-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

/** Throws 429 when the bucket is over its limit. Buckets are hashed so no raw IPs or emails are stored. */
export async function rateLimit(db: Db, bucket: string, max: number, windowSeconds: number) {
  const { data, error } = await db.rpc("rate_limit_hit", {
    p_bucket: await sha256Hex(bucket),
    p_max: max,
    p_window_seconds: windowSeconds,
  });
  if (error) throw error;
  if (data === false) throw new HttpError(429, "Too many attempts. Please wait a few minutes and try again.");
}

export async function logActivity(
  db: Db,
  actor: { id: string | null; email: string | null },
  action: string,
  target: { type: string; id: string; label?: string },
  details: Record<string, unknown> = {},
) {
  const { error } = await db.from("admin_activity_log").insert({
    actor_id: actor.id,
    actor_email: actor.email,
    action,
    target_type: target.type,
    target_id: target.id,
    target_label: target.label ?? null,
    details,
  });
  if (error) console.error("activity log", error);
}

export type Delivery = { delivered: boolean; reason?: "not_configured" | "failed" };

export function emailConfigured(): boolean {
  return Boolean(env("RESEND_API_KEY") && env("MAIL_FROM"));
}

/** Sends through Resend. Never throws: a failed email still lets the admin copy the link. */
export async function sendEmail(to: string, message: { subject: string; html: string; text: string }): Promise<Delivery> {
  if (!emailConfigured()) return { delivered: false, reason: "not_configured" };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: env("MAIL_FROM"),
        to: [to],
        subject: message.subject,
        html: message.html,
        text: message.text,
        ...(env("MAIL_REPLY_TO") ? { reply_to: env("MAIL_REPLY_TO") } : {}),
      }),
    });
    if (!res.ok) {
      console.error("Resend", res.status, await res.text());
      return { delivered: false, reason: "failed" };
    }
    return { delivered: true };
  } catch (e) {
    console.error("Resend", e);
    return { delivered: false, reason: "failed" };
  }
}

export function requireString(body: Record<string, unknown>, key: string, message: string): string {
  const value = body[key];
  if (typeof value !== "string" || !value.trim()) throw new HttpError(400, message);
  return value.trim();
}

export function requireUuid(body: Record<string, unknown>, key: string): string {
  const value = body[key];
  if (typeof value !== "string" || !/^[0-9a-f-]{36}$/i.test(value)) throw new HttpError(400, "Missing or invalid id.");
  return value;
}
