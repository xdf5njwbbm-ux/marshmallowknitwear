import { Ban, Mail, RotateCw, Search, Send, UserPlus } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { isValidEmail, normalizeEmail } from "../../../supabase/functions/_shared/core.ts";
import { IssuedLinkPanel } from "../../components/admin/IssuedLinkPanel";
import {
  Alert,
  Badge,
  Button,
  Card,
  Chips,
  ConfirmDialog,
  EmptyState,
  Field,
  PageHeader,
  Spinner,
} from "../../components/ui";
import { fetchInvitations, inviteEmployee, resendInvitation, revokeInvitation } from "../../lib/admin";
import { formatDate, fromNow } from "../../lib/format";
import { friendly } from "../../lib/supabase";
import type { Delivery, Invitation, InvitationState } from "../../lib/types";
import { useLoad } from "../../lib/useLoad";

type Filter = "all" | InvitationState;
type Issued = { email: string; link: string; delivery: Delivery; expiresAt: string };

const STATUS_BADGE: Record<InvitationState, { tone: "sand" | "amber" | "green" | "gray"; label: string }> = {
  pending: { tone: "sand", label: "Pending" },
  expired: { tone: "amber", label: "Expired" },
  accepted: { tone: "green", label: "Accepted" },
  revoked: { tone: "gray", label: "Revoked" },
};

function statusLine(i: Invitation): string {
  const sent = i.send_count > 1 ? ` · sent ${i.send_count} times` : "";
  switch (i.effective_status) {
    case "pending":
      return `Expires ${fromNow(i.expires_at)}${sent}`;
    case "expired":
      return `Expired ${fromNow(i.expires_at)}${sent}`;
    case "accepted":
      return `Joined ${formatDate(i.accepted_at)}`;
    case "revoked":
      return `Revoked ${formatDate(i.revoked_at)}`;
  }
}

function InviteForm({ onIssued, onCancel }: { onIssued: (issued: Issued) => void; onCancel: () => void }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const invalid = !isValidEmail(normalizeEmail(email));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (invalid) return;
    setBusy(true);
    setError(null);
    try {
      const result = await inviteEmployee(email, name);
      onIssued({ email: result.invitation.email, link: result.link, delivery: result.email, expiresAt: result.invitation.expires_at });
      setEmail("");
      setName("");
      setTouched(false);
    } catch (err) {
      setError(friendly(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="fade-in p-5 sm:p-6">
      <h2 className="font-display text-2xl text-char-900">Invite an employee</h2>
      <p className="mt-1 text-sm text-muted">
        They'll get a one-time link to create their password. It expires in 48 hours.
      </p>
      <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2" noValidate>
        <Field
          label="Email"
          type="email"
          inputMode="email"
          autoCapitalize="none"
          autoComplete="off"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={touched && invalid ? "Enter a valid email address." : null}
          required
        />
        <Field
          label="Name (optional)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={120}
          autoComplete="off"
          hint="Used in the email greeting. They can change it."
        />
        {error && <Alert tone="error" className="sm:col-span-2">{error}</Alert>}
        <div className="flex flex-col-reverse gap-2 sm:col-span-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={busy} icon={<Send className="size-4" />}>
            Send invitation
          </Button>
        </div>
      </form>
    </Card>
  );
}

export default function Invitations() {
  const [params, setParams] = useSearchParams();
  const showForm = params.get("new") === "1";
  const filter = (params.get("status") as Filter | null) ?? "all";
  const [query, setQuery] = useState("");
  const [issued, setIssued] = useState<Issued | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);
  const [revoking, setRevoking] = useState<Invitation | null>(null);
  const [revokeBusy, setRevokeBusy] = useState(false);
  const [revokeError, setRevokeError] = useState<string | null>(null);
  const { data, error, loading, reload } = useLoad(() => fetchInvitations());

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value === null) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: 0, pending: 0, expired: 0, accepted: 0, revoked: 0 };
    for (const i of data ?? []) {
      c.all++;
      c[i.effective_status]++;
    }
    return c;
  }, [data]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data ?? []).filter(
      (i) =>
        (filter === "all" || i.effective_status === filter) &&
        (!q || i.email.includes(q) || i.full_name.toLowerCase().includes(q)),
    );
  }, [data, filter, query]);

  const showIssued = (next: Issued) => {
    setIssued(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
    void reload();
  };

  const resend = async (inv: Invitation) => {
    setBusyId(inv.id);
    setRowError(null);
    try {
      const result = await resendInvitation(inv.id);
      showIssued({ email: inv.email, link: result.link, delivery: result.email, expiresAt: result.invitation.expires_at });
    } catch (err) {
      setRowError(friendly(err));
    } finally {
      setBusyId(null);
    }
  };

  const confirmRevoke = async () => {
    if (!revoking) return;
    setRevokeBusy(true);
    setRevokeError(null);
    try {
      await revokeInvitation(revoking.id);
      setRevoking(null);
      await reload();
    } catch (err) {
      setRevokeError(friendly(err));
    } finally {
      setRevokeBusy(false);
    }
  };

  return (
    <div className="fade-in">
      <PageHeader
        title="Invitations"
        subtitle="Only people you invite can create an account."
        actions={
          !showForm && (
            <Button variant="primary" icon={<UserPlus className="size-4.5" />} onClick={() => setParam("new", "1")}>
              Invite employee
            </Button>
          )
        }
      />

      <div className="space-y-4">
        {issued && (
          <IssuedLinkPanel
            kind="invitation"
            email={issued.email}
            link={issued.link}
            delivery={issued.delivery}
            expiresAt={issued.expiresAt}
            onDismiss={() => setIssued(null)}
          />
        )}
        {showForm && <InviteForm onIssued={showIssued} onCancel={() => setParam("new", null)} />}
      </div>

      <div className="mt-6 space-y-3">
        <Chips<Filter>
          label="Filter invitations"
          value={filter}
          onChange={(v) => setParam("status", v === "all" ? null : v)}
          options={[
            { value: "all", label: "All", count: counts.all },
            { value: "pending", label: "Pending", count: counts.pending },
            { value: "expired", label: "Expired", count: counts.expired },
            { value: "accepted", label: "Accepted", count: counts.accepted },
            { value: "revoked", label: "Revoked", count: counts.revoked },
          ]}
        />
        <label className="relative block">
          <span className="sr-only">Search invitations</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by email or name"
            className="h-11 w-full rounded-sm border border-line bg-white pr-3 pl-10 text-[16px] focus:border-char-900 focus:ring-1 focus:ring-char-900 focus:outline-none"
          />
        </label>
      </div>

      {(error || rowError) && <Alert tone="error" className="mt-4">{error ?? rowError}</Alert>}

      <Card className="mt-4">
        {!data && loading ? (
          <Spinner />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<Mail className="size-7" />}
            title={counts.all === 0 ? "No invitations yet" : "Nothing matches"}
            action={
              counts.all === 0 && !showForm ? (
                <Button variant="primary" icon={<UserPlus className="size-4.5" />} onClick={() => setParam("new", "1")}>
                  Invite your first employee
                </Button>
              ) : undefined
            }
          >
            {counts.all === 0 ? "Invite your team and track who has joined." : "Try a different filter or search."}
          </EmptyState>
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((i) => {
              const badge = STATUS_BADGE[i.effective_status];
              const open = i.effective_status === "pending" || i.effective_status === "expired";
              return (
                <li key={i.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-semibold text-char-900">{i.email}</p>
                      <Badge tone={badge.tone}>{badge.label}</Badge>
                    </div>
                    <p className="mt-0.5 text-sm text-muted">
                      {i.full_name && <span className="text-char-800">{i.full_name} · </span>}
                      {statusLine(i)}
                      {open && i.email_delivered === false && " · link shared by hand"}
                    </p>
                  </div>
                  {open && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        icon={<RotateCw className="size-4" />}
                        loading={busyId === i.id}
                        onClick={() => resend(i)}
                      >
                        Resend
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        icon={<Ban className="size-4" />}
                        disabled={busyId === i.id}
                        onClick={() => {
                          setRevokeError(null);
                          setRevoking(i);
                        }}
                      >
                        Revoke
                      </Button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <ConfirmDialog
        open={revoking !== null}
        title="Revoke invitation?"
        body={
          <p>
            The link sent to <b className="text-char-900">{revoking?.email}</b> will stop working immediately. You can invite
            them again later.
          </p>
        }
        confirmLabel="Revoke invitation"
        danger
        busy={revokeBusy}
        error={revokeError}
        onConfirm={confirmRevoke}
        onCancel={() => setRevoking(null)}
      />
    </div>
  );
}
