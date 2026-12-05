// Administrator-only: create, resend and revoke employee invitations.
// POST { action: "create", email, full_name? } | { action: "resend", id } | { action: "revoke", id }
// Every response that issues a new token includes `link`, so the admin can share it by text
// when email isn't set up (or fails).
import {
  cleanName,
  hoursFromNow,
  INVITE_TTL_HOURS,
  inviteEmail,
  inviteLink,
  isExpired,
  isValidEmail,
  normalizeEmail,
  randomToken,
  sha256Hex,
} from "../_shared/core.ts";
import {
  adminClient,
  type Admin,
  type Db,
  HttpError,
  logActivity,
  requireAdmin,
  requireUuid,
  sendEmail,
  serve,
  siteUrl,
} from "../_shared/server.ts";

const PUBLIC_COLUMNS =
  "id, email, full_name, status, effective_status, expires_at, send_count, last_sent_at, email_delivered, accepted_at, revoked_at, created_at";

async function overview(db: Db, id: string) {
  const { data, error } = await db.from("invitation_overview").select(PUBLIC_COLUMNS).eq("id", id).single();
  if (error) throw error;
  return data;
}

async function deliver(db: Db, admin: Admin, id: string, email: string, fullName: string, token: string, expiresAt: string) {
  const link = inviteLink(siteUrl(), token);
  const message = inviteEmail({ link, fullName, inviterName: admin.full_name, expiresAt });
  const delivery = await sendEmail(email, message);
  await db.from("invitations").update({ email_delivered: delivery.delivered }).eq("id", id);
  return { link, delivery };
}

async function create(db: Db, admin: Admin, body: Record<string, unknown>) {
  const email = normalizeEmail(body.email);
  if (!isValidEmail(email)) throw new HttpError(400, "Enter a valid email address.");
  const fullName = cleanName(body.full_name);

  const { data: account } = await db.from("profiles").select("id, status").eq("email", email).maybeSingle();
  if (account) {
    throw new HttpError(
      409,
      account.status === "deactivated"
        ? `${email} already has an account, but it's deactivated. Reactivate it from Employees instead.`
        : `${email} already has an account.`,
      "account_exists",
    );
  }

  const { data: open } = await db
    .from("invitations")
    .select("id, expires_at, send_count")
    .eq("email", email)
    .eq("status", "pending")
    .maybeSingle();

  if (open && !isExpired(open.expires_at)) {
    throw new HttpError(409, `${email} already has a pending invitation. Use Resend on it instead.`, "pending_exists");
  }

  const token = randomToken();
  const tokenHash = await sha256Hex(token);
  const expiresAt = hoursFromNow(INVITE_TTL_HOURS);
  let id: string;

  if (open) {
    // The old invitation expired: reissue it on the same row so history stays in one place.
    const { data, error } = await db
      .from("invitations")
      .update({
        token_hash: tokenHash,
        expires_at: expiresAt,
        last_sent_at: new Date().toISOString(),
        send_count: open.send_count + 1,
        invited_by: admin.id,
        ...(fullName ? { full_name: fullName } : {}),
      })
      .eq("id", open.id)
      .eq("status", "pending")
      .select("id")
      .single();
    if (error) throw error;
    id = data.id;
  } else {
    const { data, error } = await db
      .from("invitations")
      .insert({ email, full_name: fullName, token_hash: tokenHash, expires_at: expiresAt, invited_by: admin.id })
      .select("id")
      .single();
    if (error) {
      if (error.code === "23505") {
        throw new HttpError(409, `${email} already has a pending invitation. Use Resend on it instead.`, "pending_exists");
      }
      throw error;
    }
    id = data.id;
  }

  const { link, delivery } = await deliver(db, admin, id, email, fullName, token, expiresAt);
  await logActivity(db, admin, "invitation.created", { type: "invitation", id, label: email }, {
    email_delivered: delivery.delivered,
    reissued: Boolean(open),
  });
  return { invitation: await overview(db, id), link, email: delivery };
}

async function resend(db: Db, admin: Admin, body: Record<string, unknown>) {
  const id = requireUuid(body, "id");
  const { data: inv } = await db
    .from("invitations")
    .select("id, email, full_name, status, send_count")
    .eq("id", id)
    .maybeSingle();
  if (!inv) throw new HttpError(404, "That invitation no longer exists.");
  if (inv.status !== "pending") {
    throw new HttpError(409, `This invitation was already ${inv.status}. Send a new invitation instead.`);
  }

  const { data: account } = await db.from("profiles").select("id").eq("email", inv.email).maybeSingle();
  if (account) throw new HttpError(409, `${inv.email} already has an account.`);

  const token = randomToken();
  const expiresAt = hoursFromNow(INVITE_TTL_HOURS);
  const { error } = await db
    .from("invitations")
    .update({
      token_hash: await sha256Hex(token),
      expires_at: expiresAt,
      last_sent_at: new Date().toISOString(),
      send_count: inv.send_count + 1,
    })
    .eq("id", id)
    .eq("status", "pending");
  if (error) throw error;

  const { link, delivery } = await deliver(db, admin, id, inv.email, inv.full_name, token, expiresAt);
  await logActivity(db, admin, "invitation.resent", { type: "invitation", id, label: inv.email }, {
    email_delivered: delivery.delivered,
    send_count: inv.send_count + 1,
  });
  return { invitation: await overview(db, id), link, email: delivery };
}

async function revoke(db: Db, admin: Admin, body: Record<string, unknown>) {
  const id = requireUuid(body, "id");
  const { data, error } = await db
    .from("invitations")
    .update({ status: "revoked", revoked_at: new Date().toISOString(), revoked_by: admin.id })
    .eq("id", id)
    .eq("status", "pending")
    .select("id, email")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(409, "Only pending or expired invitations can be revoked.");
  await logActivity(db, admin, "invitation.revoked", { type: "invitation", id, label: data.email });
  return { invitation: await overview(db, id) };
}

serve(async (req, body) => {
  const db = adminClient();
  const admin = await requireAdmin(req, db);
  switch (body.action) {
    case "create":
      return create(db, admin, body);
    case "resend":
      return resend(db, admin, body);
    case "revoke":
      return revoke(db, admin, body);
    default:
      throw new HttpError(400, "Unknown action.");
  }
});
