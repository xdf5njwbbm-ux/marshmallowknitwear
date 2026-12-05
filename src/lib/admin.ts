import { callFunction, supabase } from "./supabase";
import type { ActivityEntry, DashboardStats, DirectoryEntry, Invitation, IssuedLink } from "./types";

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

/** One readable line per activity-log entry. */
export function describeActivity(e: ActivityEntry): string {
  const who = e.target_label ?? "someone";
  switch (e.action) {
    case "admin.provisioned":
      return `Administrator account set up for ${who}`;
    case "admin.transferred":
      return `Administrator role moved to ${who}`;
    case "invitation.created":
      return e.details?.reissued ? `Re-invited ${who} (old link had expired)` : `Invited ${who}`;
    case "invitation.resent":
      return `Resent the invitation to ${who}`;
    case "invitation.revoked":
      return `Revoked the invitation for ${who}`;
    case "invitation.accepted":
      return `${who} accepted their invitation and created an account`;
    case "employee.test_account_created":
      return `Created a test employee account for ${who}`;
    case "employee.deactivated":
      return `Deactivated ${who}`;
    case "employee.reactivated":
      return `Reactivated ${who}`;
    case "password.reset_link_sent":
      return `Sent a password reset link to ${who}`;
    case "password.reset_completed":
      return `${who} set a new password`;
    case "cert.suspended":
      return `Suspended ${who}'s ${e.details?.category ?? ""} authorization: ${e.details?.reason ?? ""}`;
    case "cert.reinstated":
      return `Reinstated ${who} for ${e.details?.category ?? ""}: ${e.details?.reason ?? ""}`;
    case "cert.retake_required":
      return `Required ${who} to retake “${e.details?.assessment ?? ""}”: ${e.details?.reason ?? ""}`;
    case "cert.training_assigned":
      return `Assigned ${e.details?.category ?? ""} training to ${who}: ${e.details?.reason ?? ""}`;
    case "onboarding.completed":
      return `${who} finished onboarding and introduced themselves`;
    case "onboarding.video_updated":
      return e.details?.kind === "none" ? "Removed the owner's welcome video" : "Updated the owner's welcome video";
    case "cert.retraining_required":
      return `Required retraining in ${who}: ${e.details?.reason ?? ""}`;
    default:
      return `${e.action.replace(/[._]/g, " ")}${e.target_label ? ` · ${e.target_label}` : ""}`;
  }
}
