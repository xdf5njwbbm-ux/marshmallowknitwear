import { callFunction, supabase } from "./supabase";
import type { ActivityEntry, DashboardStats, DirectoryEntry, Invitation, IssuedLink } from "./types";
import { msg, t } from "../i18n";

export async function fetchStats(): Promise<DashboardStats> {
  const { data, error } = await supabase.rpc("admin_dashboard_stats");
  if (error) throw error;
  return data as DashboardStats;
}

export async function fetchDirectory(): Promise<DirectoryEntry[]> {
  const { data, error } = await supabase.rpc("admin_employee_directory");
  if (error) throw error;
  return (data ?? []) as DirectoryEntry[];
}

export async function fetchInvitations(email?: string): Promise<Invitation[]> {
  let query = supabase.from("invitation_overview").select("*").order("created_at", { ascending: false });
  if (email) query = query.eq("email", email);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Invitation[];
}

export const ACTIVITY_PAGE = 40;

export async function fetchActivity(opts: { before?: number; prefix?: string; person?: { id: string; email: string } } = {}) {
  let query = supabase
    .from("admin_activity_log")
    .select("*")
    .order("id", { ascending: false })
    .limit(ACTIVITY_PAGE);
  if (opts.before) query = query.lt("id", opts.before);
  if (opts.prefix) query = query.like("action", `${opts.prefix}.%`);
  if (opts.person) {
    query = query.or(`target_id.eq.${opts.person.id},target_label.eq."${opts.person.email.replace(/"/g, "")}"`);
  }
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as ActivityEntry[];
}

export const inviteEmployee = (email: string, full_name: string) =>
  callFunction<IssuedLink & { invitation: Invitation }>("admin-invitations", { action: "create", email, full_name });

export const resendInvitation = (id: string) =>
  callFunction<IssuedLink & { invitation: Invitation }>("admin-invitations", { action: "resend", id });

export const revokeInvitation = (id: string) =>
  callFunction<{ invitation: Invitation }>("admin-invitations", { action: "revoke", id });

export const setEmployeeActive = (user_id: string, active: boolean) =>
  callFunction<{ ok: true }>("admin-employees", { action: active ? "reactivate" : "deactivate", user_id });

export const sendResetLink = (user_id: string) =>
  callFunction<IssuedLink & { expires_at: string }>("admin-employees", { action: "reset_link", user_id });

export async function renameEmployee(id: string, full_name: string) {
  const { error } = await supabase.from("profiles").update({ full_name }).eq("id", id);
  if (error) throw error;
}

// Category names as the activity log stores them (in English); translated when shown.
msg("Bedroom Furniture");
msg("Furniture Care Protection");
msg("Living Room Furniture");
msg("Dining Room Furniture");
msg("Mattresses and Bedding");
msg("Home Office and Occasional Furniture");

/** One readable line per activity-log entry. */
export function describeActivity(e: ActivityEntry): string {
  const who = e.target_label ?? t("someone");
  // Category names are stored in English in the log; the Spanish names are in the dictionary too.
  const category = t(String(e.details?.category ?? ""));
  const reason = String(e.details?.reason ?? "");
  const assessment = String(e.details?.assessment ?? "");
  switch (e.action) {
    case "admin.provisioned":
      return t("Administrator account set up for {who}", { who });
    case "admin.transferred":
      return t("Administrator role moved to {who}", { who });
    case "invitation.created":
      return e.details?.reissued ? t("Re-invited {who} (old link had expired)", { who }) : t("Invited {who}", { who });
    case "invitation.resent":
      return t("Resent the invitation to {who}", { who });
    case "invitation.revoked":
      return t("Revoked the invitation for {who}", { who });
    case "invitation.accepted":
      return t("{who} accepted their invitation and created an account", { who });
    case "employee.test_account_created":
      return t("Created a test employee account for {who}", { who });
    case "employee.deactivated":
      return t("Deactivated {who}", { who });
    case "employee.reactivated":
      return t("Reactivated {who}", { who });
    case "password.reset_link_sent":
      return t("Sent a password reset link to {who}", { who });
    case "password.reset_completed":
      return t("{who} set a new password", { who });
    case "cert.suspended":
      return t("Suspended {who}'s {category} authorization: {reason}", { who, category, reason });
    case "cert.reinstated":
      return t("Reinstated {who} for {category}: {reason}", { who, category, reason });
    case "cert.retake_required":
      return t("Required {who} to retake “{assessment}”: {reason}", { who, assessment, reason });
    case "cert.training_assigned":
      return t("Assigned {category} training to {who}: {reason}", { who, category, reason });
    case "onboarding.completed":
      return t("{who} finished onboarding and introduced themselves", { who });
    case "onboarding.video_updated":
      return e.details?.kind === "none" ? t("Removed the Introduction video") : t("Updated the Introduction video");
    case "cert.retraining_required":
      return t("Required retraining in {who}: {reason}", { who, reason });
    default:
      return `${e.action.replace(/[._]/g, " ")}${e.target_label ? ` · ${e.target_label}` : ""}`;
  }
}
