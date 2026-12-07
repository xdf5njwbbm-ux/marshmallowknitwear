export type Role = "admin" | "employee";
export type AccountStatus = "active" | "deactivated";

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  role: Role;
  status: AccountStatus;
  created_at: string;
  /** "en" or "es"; missing on accounts created before the language setting. */
  language?: string;
};

export type DirectoryEntry = Profile & {
  deactivated_at: string | null;
  last_sign_in_at: string | null;
  invited_by: string | null;
};

export type InvitationState = "pending" | "expired" | "accepted" | "revoked";

export type Invitation = {
  id: string;
  email: string;
  full_name: string;
  status: "pending" | "accepted" | "revoked";
  effective_status: InvitationState;
  expires_at: string;
  send_count: number;
  last_sent_at: string;
  email_delivered: boolean | null;
  accepted_at: string | null;
  revoked_at: string | null;
  created_at: string;
};

export type Delivery = { delivered: boolean; reason?: "not_configured" | "failed" };

export type IssuedLink = {
  link: string;
  email: Delivery;
  invitation?: Invitation;
  expires_at?: string;
};

export type DashboardStats = {
  total_employees: number;
  active_employees: number;
  deactivated_employees: number;
  signed_in_last_7_days: number;
  never_signed_in: number;
  pending_invitations: number;
  expired_invitations: number;
  accepted_invitations: number;
  revoked_invitations: number;
};

export type ActivityEntry = {
  id: number;
  actor_id: string | null;
  actor_email: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  target_label: string | null;
  details: Record<string, unknown>;
  created_at: string;
};
