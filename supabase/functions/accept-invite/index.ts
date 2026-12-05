// Public: an invited employee checks their link and creates their password.
// POST { action: "check", token } -> { valid, email?, full_name?, expires_at?, reason? }
// POST { action: "accept", token, password, full_name? } -> { ok, email }
// The token is single-use: it is claimed atomically before the account is created.
import { cleanName, isExpired, isWellFormedToken, passwordProblem, sha256Hex } from "../_shared/core.ts";
import { adminClient, clientIp, type Db, HttpError, logActivity, rateLimit, serve } from "../_shared/server.ts";

const REASONS: Record<string, string> = {
  invalid: "This invitation link isn't valid. Ask your manager to send a new one.",
  revoked: "This invitation was cancelled. Ask your manager if you still need access.",
  used: "This invitation has already been used. Sign in with your email and password.",
  expired: "This invitation has expired. Ask your manager to resend it.",
};

async function findInvitation(db: Db, token: unknown) {
  if (!isWellFormedToken(token)) return { reason: "invalid" as const };
  const { data } = await db
    .from("invitations")
    .select("id, email, full_name, status, expires_at, invited_by")
    .eq("token_hash", await sha256Hex(token))
    .maybeSingle();
  if (!data) return { reason: "invalid" as const };
  if (data.status === "revoked") return { reason: "revoked" as const };
  if (data.status === "accepted") return { reason: "used" as const };
  if (isExpired(data.expires_at)) return { reason: "expired" as const };
  return { invitation: data };
}

async function check(db: Db, body: Record<string, unknown>) {
  const found = await findInvitation(db, body.token);
  if (!found.invitation) return { valid: false, reason: found.reason, message: REASONS[found.reason] };
  const { email, full_name, expires_at } = found.invitation;
  return { valid: true, email, full_name, expires_at };
}

async function accept(db: Db, body: Record<string, unknown>) {
  const found = await findInvitation(db, body.token);
  if (!found.invitation) throw new HttpError(410, REASONS[found.reason], found.reason);
  const inv = found.invitation;

  const problem = passwordProblem(body.password, inv.email);
  if (problem) throw new HttpError(400, problem, "weak_password");
  const fullName = cleanName(body.full_name) || inv.full_name;
  if (!fullName) throw new HttpError(400, "Enter your name.", "name_required");

  // 1. Claim the invitation. Only one request can win this update.
  const now = new Date().toISOString();
  const { data: claimed, error: claimError } = await db
    .from("invitations")
    .update({ status: "accepted", accepted_at: now })
    .eq("id", inv.id)
    .eq("status", "pending")
    .gt("expires_at", now)
    .select("id")
    .maybeSingle();
  if (claimError) throw claimError;
  if (!claimed) throw new HttpError(410, REASONS.used, "used");

  const release = () =>
    db.from("invitations").update({ status: "pending", accepted_at: null }).eq("id", inv.id).is("accepted_user_id", null);

  // 2. Create the sign-in account.
  const { data: created, error: createError } = await db.auth.admin.createUser({
    email: inv.email,
    password: body.password as string,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });
  if (createError || !created.user) {
    await release();
    if (/already|registered|exists/i.test(createError?.message ?? "")) {
      throw new HttpError(
        409,
        "An account already exists for this email. Try signing in, or ask your manager for help.",
        "account_exists",
      );
    }
    if (/password/i.test(createError?.message ?? "")) {
      throw new HttpError(400, createError!.message, "weak_password");
    }
    throw createError ?? new Error("createUser returned no user");
  }
  const userId = created.user.id;

  // 3. Create the employee profile. The database refuses anything but the employee role here.
  const { error: profileError } = await db.from("profiles").insert({
    id: userId,
    email: inv.email,
    full_name: fullName,
    role: "employee",
    invited_by: inv.invited_by,
  });
  if (profileError) {
    await db.auth.admin.deleteUser(userId);
    await release();
    if (profileError.code === "23505") {
      throw new HttpError(409, "An account already exists for this email. Try signing in.", "account_exists");
    }
    throw profileError;
  }

  await db.from("invitations").update({ accepted_user_id: userId }).eq("id", inv.id);
  await logActivity(db, { id: userId, email: inv.email }, "invitation.accepted", {
    type: "invitation",
    id: inv.id,
    label: inv.email,
  });
  return { ok: true, email: inv.email };
}

serve(async (req, body) => {
  const db = adminClient();
  const ip = clientIp(req);
  switch (body.action) {
    case "check":
      await rateLimit(db, `invite-check:${ip}`, 40, 600);
      return check(db, body);
    case "accept":
      await rateLimit(db, `invite-accept:${ip}`, 10, 600);
      return accept(db, body);
    default:
      throw new HttpError(400, "Unknown action.");
  }
});
