// Public: forgotten-password flow, using single-use hashed tokens like the invitations.
// POST { action: "request", email }        -> always { ok: true, email_configured } (never reveals whether an account exists)
// POST { action: "check", token }          -> { valid, email?, reason?, message? }
// POST { action: "complete", token, password } -> { ok, email }
import {
  isExpired,
  isValidEmail,
  isWellFormedToken,
  normalizeEmail,
  passwordProblem,
  randomToken,
  resetEmail,
  resetLink,
  SELF_RESET_TTL_MINUTES,
  sha256Hex,
} from "../_shared/core.ts";
import {
  adminClient,
  clientIp,
  type Db,
  emailConfigured,
  HttpError,
  logActivity,
  rateLimit,
  sendEmail,
  serve,
  siteUrl,
} from "../_shared/server.ts";

const MESSAGES: Record<string, string> = {
  invalid: "This reset link isn't valid. Request a new one.",
  used: "This reset link has already been used. Request a new one if you still need it.",
  expired: "This reset link has expired. Request a new one.",
  inactive: "This account is deactivated. Contact your manager.",
};

async function request(db: Db, req: Request, body: Record<string, unknown>) {
  const email = normalizeEmail(body.email);
  if (!isValidEmail(email)) throw new HttpError(400, "Enter a valid email address.");
  await rateLimit(db, `reset-ip:${clientIp(req)}`, 10, 3600);
  if (!emailConfigured()) return { ok: true, email_configured: false };
  await rateLimit(db, `reset-email:${email}`, 3, 3600);

  const { data: person } = await db
    .from("profiles")
    .select("id, email, full_name, status")
    .eq("email", email)
    .maybeSingle();

  if (person && person.status === "active") {
    await db.from("password_resets").delete().eq("user_id", person.id).is("used_at", null);
    const token = randomToken();
    const expiresAt = new Date(Date.now() + SELF_RESET_TTL_MINUTES * 60_000).toISOString();
    const { error } = await db.from("password_resets").insert({
      user_id: person.id,
      token_hash: await sha256Hex(token),
      requested_by: "self",
      expires_at: expiresAt,
    });
    if (error) throw error;
    await sendEmail(
      person.email,
      resetEmail({ link: resetLink(siteUrl(), token), fullName: person.full_name, expiresAt, byAdmin: false }),
    );
  }
  return { ok: true, email_configured: true };
}

async function findReset(db: Db, token: unknown) {
  if (!isWellFormedToken(token)) return { reason: "invalid" as const };
  const { data } = await db
    .from("password_resets")
    .select("id, user_id, expires_at, used_at, profiles!inner(email, status)")
    .eq("token_hash", await sha256Hex(token))
    .maybeSingle();
  if (!data) return { reason: "invalid" as const };
  if (data.used_at) return { reason: "used" as const };
  if (isExpired(data.expires_at)) return { reason: "expired" as const };
  const profile = data.profiles as unknown as { email: string; status: string };
  if (profile.status !== "active") return { reason: "inactive" as const };
  return { reset: { id: data.id as string, user_id: data.user_id as string, email: profile.email } };
}

async function check(db: Db, body: Record<string, unknown>) {
  const found = await findReset(db, body.token);
  if (!found.reset) return { valid: false, reason: found.reason, message: MESSAGES[found.reason] };
  return { valid: true, email: found.reset.email };
}

async function complete(db: Db, body: Record<string, unknown>) {
  const found = await findReset(db, body.token);
  if (!found.reset) throw new HttpError(410, MESSAGES[found.reason], found.reason);
  const { id, user_id, email } = found.reset;

  const problem = passwordProblem(body.password, email);
  if (problem) throw new HttpError(400, problem, "weak_password");

  // Claim the token first so it can only ever be used once.
  const now = new Date().toISOString();
  const { data: claimed, error: claimError } = await db
    .from("password_resets")
    .update({ used_at: now })
    .eq("id", id)
    .is("used_at", null)
    .gt("expires_at", now)
    .select("id")
    .maybeSingle();
  if (claimError) throw claimError;
  if (!claimed) throw new HttpError(410, MESSAGES.used, "used");

  const { error } = await db.auth.admin.updateUserById(user_id, { password: body.password as string });
  if (error) {
    await db.from("password_resets").update({ used_at: null }).eq("id", id);
    if (/password/i.test(error.message)) throw new HttpError(400, error.message, "weak_password");
    throw error;
  }

  await logActivity(db, { id: user_id, email }, "password.reset_completed", { type: "profile", id: user_id, label: email });
  return { ok: true, email };
}

serve(async (req, body) => {
  const db = adminClient();
  switch (body.action) {
    case "request":
      return request(db, req, body);
    case "check":
      await rateLimit(db, `reset-check:${clientIp(req)}`, 40, 600);
      return check(db, body);
    case "complete":
      await rateLimit(db, `reset-complete:${clientIp(req)}`, 10, 600);
      return complete(db, body);
    default:
      throw new HttpError(400, "Unknown action.");
  }
});
