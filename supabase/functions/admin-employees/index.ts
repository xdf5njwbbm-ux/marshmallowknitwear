// Administrator-only: manage existing employee accounts.
// POST { action: "deactivate", user_id } | { action: "reactivate", user_id } | { action: "reset_link", user_id }
import { ADMIN_RESET_TTL_HOURS, hoursFromNow, randomToken, resetEmail, resetLink, sha256Hex } from "../_shared/core.ts";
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

async function employee(db: Db, userId: string) {
  const { data } = await db
    .from("profiles")
    .select("id, email, full_name, role, status")
    .eq("id", userId)
    .maybeSingle();
  if (!data) throw new HttpError(404, "That employee no longer exists.");
  if (data.role !== "employee") throw new HttpError(403, "The administrator account can't be changed here.");
  return data;
}

async function setActive(db: Db, admin: Admin, userId: string, active: boolean) {
  const person = await employee(db, userId);
  const wanted = active ? "active" : "deactivated";
  if (person.status !== wanted) {
    const { error } = await db
      .from("profiles")
      .update({ status: wanted, deactivated_at: active ? null : new Date().toISOString() })
      .eq("id", userId);
    if (error) throw error;
  }

  // A ban stops new sign-ins and session refreshes; row-level security already blocks a deactivated account.
  const { error: authError } = await db.auth.admin.updateUserById(userId, {
    ban_duration: active ? "none" : "876000h",
  });
  if (authError) throw authError;

  if (!active) await db.from("password_resets").delete().eq("user_id", userId).is("used_at", null);

  await logActivity(db, admin, active ? "employee.reactivated" : "employee.deactivated", {
    type: "profile",
    id: userId,
    label: person.email,
  });
  return { ok: true, status: wanted };
}

async function sendResetLink(db: Db, admin: Admin, userId: string) {
  const person = await employee(db, userId);
  if (person.status !== "active") throw new HttpError(409, "Reactivate this account before sending a reset link.");

  // Only the newest link works.
  await db.from("password_resets").delete().eq("user_id", userId).is("used_at", null);

  const token = randomToken();
  const expiresAt = hoursFromNow(ADMIN_RESET_TTL_HOURS);
  const { error } = await db.from("password_resets").insert({
    user_id: userId,
    token_hash: await sha256Hex(token),
    requested_by: "admin",
    expires_at: expiresAt,
  });
  if (error) throw error;

  const link = resetLink(siteUrl(), token);
  const delivery = await sendEmail(
    person.email,
    resetEmail({ link, fullName: person.full_name, expiresAt, byAdmin: true }),
  );
  await logActivity(db, admin, "password.reset_link_sent", { type: "profile", id: userId, label: person.email }, {
    email_delivered: delivery.delivered,
  });
  return { link, email: delivery, expires_at: expiresAt };
}

serve(async (req, body) => {
  const db = adminClient();
  const admin = await requireAdmin(req, db);
  const userId = requireUuid(body, "user_id");
  switch (body.action) {
    case "deactivate":
      return setActive(db, admin, userId, false);
    case "reactivate":
      return setActive(db, admin, userId, true);
    case "reset_link":
      return sendResetLink(db, admin, userId);
    default:
      throw new HttpError(400, "Unknown action.");
  }
});
